create table public.portal_ad_weekly_results (
  project_id uuid not null references public.portal_projects(id) on delete cascade,
  ad_id text not null check (ad_id ~ '^[0-9]{1,30}$'),
  ad_name text not null check (char_length(ad_name) between 1 and 200),
  campaign_name text check (char_length(campaign_name) <= 200),
  week_start date not null check (extract(isodow from week_start) = 1),
  traffic integer check (traffic >= 0),
  leads integer check (leads >= 0),
  spend_cents integer check (spend_cents >= 0),
  source text check (char_length(source) <= 200),
  currency text not null default 'CAD' check (currency in ('CAD', 'USD')),
  result_metric text not null default 'leads' check (result_metric in ('leads', 'messaging_conversations')),
  primary key (project_id, ad_id, week_start),
  check (traffic is not null or leads is not null or spend_cents is not null)
);

alter table public.portal_ad_weekly_results enable row level security;
revoke all on public.portal_ad_weekly_results from public, anon, authenticated;
grant select, insert, update on public.portal_ad_weekly_results to service_role;

create function public.portal_owner_save_ad_results(
  p_session_hash text, p_project_id uuid, p_ad_id text, p_ad_name text, p_campaign_name text,
  p_week_start date, p_traffic integer, p_leads integer, p_spend_cents integer,
  p_source text, p_currency text, p_result_metric text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  insert into public.portal_ad_weekly_results (
    project_id, ad_id, ad_name, campaign_name, week_start, traffic, leads, spend_cents, source, currency, result_metric
  )
  select p.id, p_ad_id, btrim(p_ad_name), nullif(btrim(p_campaign_name), ''),
    p_week_start, p_traffic, p_leads, p_spend_cents, nullif(btrim(p_source), ''), p_currency, p_result_metric
  from public.portal_projects p
  where p.id = p_project_id and p.kind = 'ads'
  on conflict (project_id, ad_id, week_start) do update
  set ad_name = excluded.ad_name, campaign_name = excluded.campaign_name, traffic = excluded.traffic,
      leads = excluded.leads, spend_cents = excluded.spend_cents, source = excluded.source,
      currency = excluded.currency, result_metric = excluded.result_metric;
  return found;
end;
$$;

revoke all on function public.portal_owner_save_ad_results(text,uuid,text,text,text,date,integer,integer,integer,text,text,text)
  from public, anon, authenticated;
grant execute on function public.portal_owner_save_ad_results(text,uuid,text,text,text,date,integer,integer,integer,text,text,text)
  to service_role;

create or replace function public.portal_project_detail(p_project_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'title', p.title, 'kind', p.kind, 'client_id', p.client_id,
    'client_name', c.name, 'paused', p.paused,
    'items', coalesce((
      select jsonb_agg(to_jsonb(i) order by i.created_at, i.id)
      from public.portal_items i where i.project_id = p.id
    ), '[]'::jsonb),
    'updates', coalesce((
      select jsonb_agg(to_jsonb(u) order by u.created_at desc, u.id)
      from (select * from public.portal_updates where project_id = p.id
            order by created_at desc, id limit 25) u
    ), '[]'::jsonb),
    'reports', coalesce((
      select jsonb_agg(to_jsonb(r) - 'project_id' order by r.week_start desc)
      from public.portal_weekly_results r where r.project_id = p.id
    ), '[]'::jsonb),
    'ad_reports', coalesce((
      select jsonb_agg(to_jsonb(r) - 'project_id' order by r.week_start desc, r.ad_id)
      from public.portal_ad_weekly_results r where r.project_id = p.id
    ), '[]'::jsonb)
  )
  from public.portal_projects p join public.portal_clients c on c.id = p.client_id
  where p.id = p_project_id;
$$;

create or replace function public.portal_snapshot(p_session_hash text, p_project_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with signed_in as (
    select email from public.portal_sessions
    where session_hash = p_session_hash and expires_at > now()
  ), allowed_projects as (
    select p.id, p.title, p.kind, p.paused, c.name as client_name, p.created_at
    from signed_in s join public.portal_clients c on c.email = s.email and c.enabled
    join public.portal_projects p on p.client_id = c.id
  )
  select jsonb_build_object(
    'projects', coalesce((select jsonb_agg(to_jsonb(p) - 'created_at' order by p.paused, p.created_at desc, p.id)
      from allowed_projects p), '[]'::jsonb),
    'project', (select public.portal_project_detail(p.id)
      from allowed_projects p where p_project_id is null or p.id = p_project_id
      order by p.paused, p.created_at desc, p.id limit 1)
  )
  from signed_in where public.portal_can_sign_in(email);
$$;

create or replace function public.portal_preview_snapshot(
  p_session_hash text, p_allowed_emails text[], p_client_id uuid, p_project_id uuid
)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with signed_in as (
    select 1 from public.portal_preview_sessions
    where session_hash = p_session_hash and expires_at > now() and email = any(p_allowed_emails)
  ), selected_client as (
    select c.id, c.name
    from signed_in cross join public.portal_clients c
    where (p_client_id is null and p_project_id is null)
      or c.id = coalesce(p_client_id, (select client_id from public.portal_projects where id = p_project_id))
    order by c.name, c.id limit 1
  ), selected_projects as (
    select p.id, p.title, p.kind, p.paused, c.name as client_name, p.created_at
    from public.portal_projects p join selected_client c on p.client_id = c.id
  )
  select jsonb_build_object(
    'preview', jsonb_build_object(
      'clientId', (select id from selected_client),
      'clients', coalesce((
        select jsonb_agg(jsonb_build_object('id', id, 'name', name) order by name, id)
        from public.portal_clients
      ), '[]'::jsonb)
    ),
    'projects', coalesce((
      select jsonb_agg(to_jsonb(p) - 'created_at' order by p.paused, p.created_at desc, p.id)
      from selected_projects p
    ), '[]'::jsonb),
    'project', (
      select public.portal_project_detail(p.id) from selected_projects p
      where p_project_id is null or p.id = p_project_id
      order by p.paused, p.created_at desc, p.id limit 1
    )
  )
  from signed_in;
$$;
