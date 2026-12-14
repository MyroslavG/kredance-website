alter table public.portal_ad_weekly_results
  add column ad_active boolean not null default false;

create function public.portal_owner_save_ad_results(
  p_session_hash text, p_project_id uuid, p_ad_id text, p_ad_name text, p_campaign_name text,
  p_week_start date, p_traffic integer, p_leads integer, p_spend_cents integer,
  p_source text, p_currency text, p_result_metric text, p_ad_active boolean
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('portal-ad:' || p_project_id::text || ':' || p_ad_id, 0));
  if not public.portal_owner_save_ad_results(
    p_session_hash, p_project_id, p_ad_id, p_ad_name, p_campaign_name, p_week_start,
    p_traffic, p_leads, p_spend_cents, p_source, p_currency, p_result_metric
  ) then return false; end if;
  if p_ad_active is not null then
    update public.portal_ad_weekly_results set ad_active = p_ad_active
    where project_id = p_project_id and ad_id = p_ad_id and ad_active is distinct from p_ad_active;
  end if;
  return true;
end;
$$;

revoke all on function public.portal_owner_save_ad_results(text,uuid,text,text,text,date,integer,integer,integer,text,text,text,boolean)
  from public, anon, authenticated;
grant execute on function public.portal_owner_save_ad_results(text,uuid,text,text,text,date,integer,integer,integer,text,text,text,boolean)
  to service_role;
