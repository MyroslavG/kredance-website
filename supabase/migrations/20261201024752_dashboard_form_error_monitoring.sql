-- Safe, aggregate-only form diagnostics for the owner dashboard.
-- Keeps raw inquiry details and visitor identifiers out of monitoring.
create function public.dashboard_form_error_summary(
  p_session_hash text,
  p_days integer default 30
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cutoff timestamptz := now() - make_interval(days => greatest(1, least(p_days, 90)));
begin
  if not public.dashboard_session_valid(p_session_hash) then
    raise exception 'unauthorized';
  end if;

  return coalesce((
    select jsonb_agg(to_jsonb(summary) order by summary.count desc, summary.code)
    from (
      select
        coalesce(error_code, 'unknown') as code,
        count(*) as count
      from public.site_events
      where event_name = 'form_error'
        and created_at >= cutoff
        and coalesce(attribution->'utm'->>'utm_source', '') <> 'setup-test'
      group by code
    ) summary
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.dashboard_form_error_summary(text, integer)
  from public, anon, authenticated;
grant execute on function public.dashboard_form_error_summary(text, integer)
  to service_role;
