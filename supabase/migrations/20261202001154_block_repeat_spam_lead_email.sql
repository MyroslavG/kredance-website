-- Exact addresses are blocked before a lead or outbound notification is created.
-- This table is intentionally private; only the server's service-role RPC may read it.
create table public.lead_email_blocks (
  email text primary key check (
    email = lower(btrim(email))
    and position('@' in email) > 1
  ),
  created_at timestamptz not null default now()
);

alter table public.lead_email_blocks enable row level security;
revoke all on public.lead_email_blocks from public, anon, authenticated;
grant select, insert, update, delete on public.lead_email_blocks to service_role;

insert into public.lead_email_blocks (email)
values ('talltower100@gmail.com')
on conflict (email) do nothing;

create or replace function public.accept_website_lead(p_submission_id uuid,p_payload_hash text,p_ip_hash text,p_lead jsonb,p_emails jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare existing public.website_leads; new_id uuid; kind text := coalesce(p_lead->>'kind','contractor_review');
begin
  if exists (
    select 1
    from public.lead_email_blocks
    where email = lower(btrim(coalesce(p_lead->>'email', '')))
  ) then
    raise exception 'request_blocked';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('ip:' || p_ip_hash,0));
  perform pg_advisory_xact_lock(hashtextextended('email:' || (p_lead->>'email'),0));
  perform pg_advisory_xact_lock(hashtextextended('submission:' || p_submission_id::text,0));
  select * into existing from public.website_leads where submission_id = p_submission_id;
  if found then
    if existing.payload_hash <> p_payload_hash then raise exception 'submission_conflict'; end if;
    return jsonb_build_object('id',existing.id,'created',false);
  end if;
  if (select count(*) from public.website_leads where ip_hash=p_ip_hash and created_at>now()-interval '15 minutes')>=5
    or (select count(*) from public.website_leads where email=p_lead->>'email' and created_at>now()-interval '1 hour')>=3 then raise exception 'rate_limited'; end if;
  if kind not in ('contractor_review','website_review','contact') then raise exception 'invalid_kind'; end if;
  if jsonb_typeof(p_emails)<>'array' or jsonb_array_length(p_emails)<>1 or p_emails->0->>'kind'<>'owner' then raise exception 'invalid_emails'; end if;
  insert into public.website_leads(submission_id,payload_hash,ip_hash,name,email,website,problem,attribution,offer,service,subject,session_hash,next_action)
  values(p_submission_id,p_payload_hash,p_ip_hash,p_lead->>'name',p_lead->>'email',coalesce(p_lead->>'website',''),p_lead->>'problem',p_lead->'attribution',
    case kind when 'contact' then 'project-inquiry' when 'website_review' then 'website-review' else 'contractor-website-review' end,
    coalesce(p_lead->>'service',''),coalesce(p_lead->>'subject','Website review'),p_lead->>'sessionHash',
    case when kind='contact' then 'Reply to the project inquiry' else 'Review website and reply with three improvements' end)
  returning id into new_id;
  insert into public.lead_email_jobs(lead_id,kind,payload) select new_id,item->>'kind',item->'payload' from jsonb_array_elements(p_emails) item;
  if kind='contractor_review' then
    insert into public.lead_funnel_events(id,event_name,location) values(new_id,'review_inquiry_saved','contractor');
  end if;
  insert into public.site_events(id,event_name,session_hash,page,service,placement,attribution)
  values(new_id,'lead_saved',p_lead->>'sessionHash',case when kind='contractor_review' then '/websites-for-contractors' else '/contact' end,coalesce(p_lead->>'service',''),'server',p_lead->'attribution');
  return jsonb_build_object('id',new_id,'created',true);
end; $$;

revoke all on function public.accept_website_lead(uuid, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.accept_website_lead(uuid, text, text, jsonb, jsonb) to service_role;
