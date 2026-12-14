-- Only the existing server role can call these RPCs. Browser roles cannot read
-- portal tables. Every project read and client response checks active access.
create table public.portal_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 150),
  email text not null check (email = lower(email) and char_length(email) between 3 and 254),
  enabled boolean not null default true,
  unique (email, name)
);

create table public.portal_projects (
  id uuid primary key,
  client_id uuid not null references public.portal_clients(id),
  source_lead_id uuid references public.website_leads(id) on delete set null,
  title text not null check (char_length(title) between 1 and 150),
  kind text not null check (kind in ('website', 'ads')),
  created_at timestamptz not null default now(),
  unique (source_lead_id, kind)
);
create index portal_projects_client_idx on public.portal_projects (client_id, created_at desc);

create table public.portal_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portal_projects(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 150),
  detail text not null default '' check (char_length(detail) <= 1600),
  kind text not null check (kind in ('materials', 'review', 'milestone')),
  stage text not null check (stage in ('client', 'kredance', 'done')),
  due_on date,
  link_url text check (char_length(link_url) <= 2048 and link_url like 'https://%'),
  client_note text check (char_length(client_note) <= 1600),
  client_link text check (char_length(client_link) <= 2048 and client_link like 'https://%'),
  revision integer not null default 0,
  created_at timestamptz not null default now(),
  check (stage <> 'client' or kind <> 'milestone'),
  check (stage <> 'client' or kind <> 'review' or link_url is not null)
);
create index portal_items_project_idx on public.portal_items (project_id, created_at, id);

create table public.portal_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portal_projects(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 1600),
  actor text not null check (actor in ('client', 'kredance')),
  created_at timestamptz not null default now()
);
create index portal_updates_recent_idx on public.portal_updates (project_id, created_at desc, id);

create table public.portal_sessions (
  session_hash text primary key,
  email text not null,
  expires_at timestamptz not null default (now() + interval '8 hours')
);
create index portal_sessions_expiry_idx on public.portal_sessions (expires_at);

alter table public.portal_clients enable row level security;
alter table public.portal_projects enable row level security;
alter table public.portal_items enable row level security;
alter table public.portal_updates enable row level security;
alter table public.portal_sessions enable row level security;
revoke all on public.portal_clients, public.portal_projects, public.portal_items,
  public.portal_updates, public.portal_sessions from public, anon, authenticated;
grant select, insert, update on public.portal_clients, public.portal_items to service_role;
grant select, insert on public.portal_projects, public.portal_updates to service_role;
grant select, insert, delete on public.portal_sessions to service_role;

create function public.portal_can_sign_in(p_email text)
returns boolean language sql stable security invoker set search_path = ''
as $$
  select exists(select 1 from public.portal_clients where email = p_email and enabled);
$$;

create function public.portal_start_session(p_email text, p_session_hash text)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.portal_can_sign_in(p_email) then
    return false;
  end if;
  delete from public.portal_sessions where expires_at <= now();
  insert into public.portal_sessions (session_hash, email) values (p_session_hash, p_email);
  return true;
end;
$$;

create function public.portal_end_session(p_session_hash text)
returns void language sql security invoker set search_path = ''
as $$
  delete from public.portal_sessions where session_hash = p_session_hash;
$$;

create function public.portal_project_detail(p_project_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'title', p.title, 'kind', p.kind, 'client_id', p.client_id,
    'client_name', c.name,
    'items', coalesce((
      select jsonb_agg(to_jsonb(i) order by i.created_at, i.id)
      from public.portal_items i where i.project_id = p.id
    ), '[]'::jsonb),
    'updates', coalesce((
      select jsonb_agg(to_jsonb(u) order by u.created_at desc, u.id)
      from (select * from public.portal_updates where project_id = p.id
            order by created_at desc, id limit 25) u
    ), '[]'::jsonb)
  )
  from public.portal_projects p join public.portal_clients c on c.id = p.client_id
  where p.id = p_project_id;
$$;

create function public.portal_snapshot(p_session_hash text, p_project_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with signed_in as (
    select email from public.portal_sessions
    where session_hash = p_session_hash and expires_at > now()
  ), allowed_projects as (
    select p.id, p.title, p.kind, c.name as client_name, p.created_at
    from signed_in s join public.portal_clients c on c.email = s.email and c.enabled
    join public.portal_projects p on p.client_id = c.id
  )
  select jsonb_build_object(
    'projects', coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at desc, p.id)
      from allowed_projects p), '[]'::jsonb),
    'project', (select public.portal_project_detail(p.id)
      from allowed_projects p where p_project_id is null or p.id = p_project_id
      order by p.created_at desc, p.id limit 1)
  )
  from signed_in where public.portal_can_sign_in(email);
$$;

create function public.portal_respond(
  p_session_hash text, p_item_id uuid, p_revision integer, p_action text,
  p_note text, p_link text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  item public.portal_items;
  activity text;
begin
  update public.portal_items i
  set stage = case when p_action = 'approve' then 'done' else 'kredance' end,
      client_note = nullif(p_note, ''), client_link = p_link, revision = i.revision + 1
  from public.portal_projects p, public.portal_clients c, public.portal_sessions s
  where i.id = p_item_id and i.revision = p_revision and i.stage = 'client'
    and p.id = i.project_id and c.id = p.client_id and c.enabled
    and s.email = c.email and s.session_hash = p_session_hash and s.expires_at > now()
    and (
      (i.kind = 'review' and (p_action = 'approve'
        or (p_action = 'request_changes' and nullif(btrim(p_note), '') is not null)))
      or (i.kind = 'materials' and p_action = 'submit'
        and (nullif(btrim(p_note), '') is not null or p_link is not null))
    )
  returning i.* into item;
  if not found then return false; end if;
  activity := case p_action when 'approve' then 'Approved: '
    when 'request_changes' then 'Requested changes: ' else 'Sent materials: ' end;
  insert into public.portal_updates (project_id, message, actor)
    values (item.project_id, activity || item.title, 'client');
  return true;
end;
$$;

create function public.portal_owner_snapshot(p_session_hash text, p_project_id uuid, p_lead_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'clients', coalesce((select jsonb_agg(to_jsonb(c) order by c.name, c.id) from public.portal_clients c), '[]'::jsonb),
    'projects', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'title', p.title, 'kind', p.kind,
        'client_name', c.name) order by p.created_at desc, p.id)
      from public.portal_projects p join public.portal_clients c on c.id = p.client_id
    ), '[]'::jsonb),
    'project', public.portal_project_detail(coalesce(p_project_id, (
      select id from public.portal_projects order by created_at desc, id limit 1
    ))),
    'lead', (
      select jsonb_build_object('id', id, 'name', name, 'business_name', business_name,
        'email', email, 'service', service) from public.website_leads where id = p_lead_id
    )
  )
  where public.dashboard_session_valid(p_session_hash);
$$;

create function public.portal_owner_create(
  p_session_hash text, p_project_id uuid, p_client_id uuid, p_name text, p_email text,
  p_lead_id uuid, p_title text, p_kind text, p_items jsonb
)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare
  client uuid;
  project uuid;
begin
  if not public.dashboard_session_valid(p_session_hash) then return null; end if;
  if p_client_id is null then
    insert into public.portal_clients (name, email) values (p_name, p_email)
      on conflict (email, name) do update set name = excluded.name returning id into client;
  else
    client := p_client_id;
  end if;
  insert into public.portal_projects (id, client_id, source_lead_id, title, kind)
    values (p_project_id, client, p_lead_id, p_title, p_kind)
    on conflict (id) do nothing returning id into project;
  if project is null then
    return (select id from public.portal_projects
      where id = p_project_id and client_id = client and kind = p_kind and title = p_title
      and source_lead_id is not distinct from p_lead_id);
  end if;
  insert into public.portal_items (project_id, title, detail, kind, stage)
    select project, item.title, item.detail, item.kind, item.stage
      from jsonb_to_recordset(p_items) as item(title text, detail text, kind text, stage text);
  insert into public.portal_updates (project_id, message, actor)
    values (project, 'Project created', 'kredance');
  return project;
end;
$$;

create function public.portal_owner_save_item(
  p_session_hash text, p_project_id uuid, p_item_id uuid, p_revision integer,
  p_title text, p_detail text, p_kind text, p_stage text, p_due_on date, p_link_url text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  item public.portal_items;
  status_label text;
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  if p_item_id is null then
    insert into public.portal_items (project_id, title, detail, kind, stage, due_on, link_url)
      values (p_project_id, p_title, p_detail, p_kind, p_stage, p_due_on, p_link_url)
      returning * into item;
  else
    update public.portal_items
      set title = p_title, detail = p_detail, kind = p_kind, stage = p_stage,
          due_on = p_due_on, link_url = p_link_url, revision = revision + 1
      where id = p_item_id and project_id = p_project_id and revision = p_revision
      returning * into item;
    if not found then return false; end if;
  end if;
  status_label := case item.stage when 'done' then 'Completed: '
    when 'client' then 'Needs your input: ' else 'Kredance is working on: ' end;
  insert into public.portal_updates (project_id, message, actor)
    values (p_project_id, status_label || item.title, 'kredance');
  return true;
end;
$$;

create function public.portal_owner_add_update(p_session_hash text, p_project_id uuid, p_message text)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  insert into public.portal_updates (project_id, message, actor)
    values (p_project_id, p_message, 'kredance');
  return true;
end;
$$;

create function public.portal_owner_client_access(p_session_hash text, p_client_id uuid, p_enabled boolean)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  update public.portal_clients set enabled = p_enabled where id = p_client_id;
  return found;
end;
$$;

create function public.portal_owner_invite_email(p_session_hash text, p_client_id uuid)
returns text language sql stable security invoker set search_path = ''
as $$
  select email from public.portal_clients where id = p_client_id and enabled
    and public.dashboard_session_valid(p_session_hash);
$$;

revoke all on function public.portal_can_sign_in(text), public.portal_start_session(text,text),
  public.portal_end_session(text), public.portal_project_detail(uuid), public.portal_snapshot(text,uuid),
  public.portal_respond(text,uuid,integer,text,text,text), public.portal_owner_snapshot(text,uuid,uuid),
  public.portal_owner_create(text,uuid,uuid,text,text,uuid,text,text,jsonb),
  public.portal_owner_save_item(text,uuid,uuid,integer,text,text,text,text,date,text),
  public.portal_owner_add_update(text,uuid,text), public.portal_owner_client_access(text,uuid,boolean),
  public.portal_owner_invite_email(text,uuid)
  from public, anon, authenticated;
grant execute on function public.portal_can_sign_in(text), public.portal_start_session(text,text),
  public.portal_end_session(text), public.portal_project_detail(uuid), public.portal_snapshot(text,uuid),
  public.portal_respond(text,uuid,integer,text,text,text), public.portal_owner_snapshot(text,uuid,uuid),
  public.portal_owner_create(text,uuid,uuid,text,text,uuid,text,text,jsonb),
  public.portal_owner_save_item(text,uuid,uuid,integer,text,text,text,text,date,text),
  public.portal_owner_add_update(text,uuid,text), public.portal_owner_client_access(text,uuid,boolean),
  public.portal_owner_invite_email(text,uuid)
  to service_role;


create table public.portal_weekly_results (
  project_id uuid not null references public.portal_projects(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  traffic integer check (traffic >= 0),
  leads integer check (leads >= 0),
  spend_cents integer check (spend_cents >= 0),
  source text check (char_length(source) <= 200),
  primary key (project_id, week_start),
  check (traffic is not null or leads is not null or spend_cents is not null)
);

alter table public.portal_weekly_results enable row level security;
revoke all on public.portal_weekly_results from public, anon, authenticated;
grant select, insert, update on public.portal_weekly_results to service_role;

create or replace function public.portal_project_detail(p_project_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id, 'title', p.title, 'kind', p.kind, 'client_id', p.client_id,
    'client_name', c.name,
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
    ), '[]'::jsonb)
  )
  from public.portal_projects p join public.portal_clients c on c.id = p.client_id
  where p.id = p_project_id;
$$;

create function public.portal_owner_save_results(
  p_session_hash text, p_project_id uuid, p_week_start date,
  p_traffic integer, p_leads integer, p_spend_cents integer, p_source text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  insert into public.portal_weekly_results (project_id, week_start, traffic, leads, spend_cents, source)
  select p.id, p_week_start, p_traffic, p_leads, p_spend_cents, nullif(btrim(p_source), '')
  from public.portal_projects p
  where p.id = p_project_id and (p.kind = 'ads' or p_spend_cents is null)
  on conflict (project_id, week_start) do update
  set traffic = excluded.traffic, leads = excluded.leads,
      spend_cents = excluded.spend_cents, source = excluded.source;
  return found;
end;
$$;

revoke all on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text)
  from public, anon, authenticated;
grant execute on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text)
  to service_role;


-- Client workspaces may be prepared before their authorized sign-in address is known.
alter table public.portal_clients alter column email drop not null;
alter table public.portal_clients add check (not enabled or email is not null);
create unique index portal_pending_client_name_idx on public.portal_clients (lower(name)) where email is null;
alter table public.portal_projects add column paused boolean not null default false;
grant update (paused) on public.portal_projects to service_role;

alter table public.portal_weekly_results
  add column currency text not null default 'CAD' check (currency in ('CAD', 'USD')),
  add column origin text not null default 'manual' check (origin in ('manual', 'ga4', 'meta'));

create table public.portal_reporting_sources (
  project_id uuid primary key references public.portal_projects(id) on delete cascade,
  account_id text not null check (account_id ~ '^[0-9]{1,24}$'),
  hostname text check (char_length(hostname) <= 253),
  campaigns text[] not null default '{}' check (cardinality(campaigns) <= 20),
  event_name text not null check (char_length(event_name) between 1 and 100),
  enabled boolean not null default false,
  revision integer not null default 0,
  last_sync_at timestamptz,
  last_error text check (char_length(last_error) <= 140)
);
alter table public.portal_reporting_sources enable row level security;
revoke all on public.portal_reporting_sources from public, anon, authenticated;
grant select, insert, update on public.portal_reporting_sources to service_role;

create or replace function public.portal_owner_create(
  p_session_hash text, p_project_id uuid, p_client_id uuid, p_name text, p_email text,
  p_lead_id uuid, p_title text, p_kind text, p_items jsonb
)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare
  client uuid;
  project uuid;
begin
  if not public.dashboard_session_valid(p_session_hash) then return null; end if;
  if p_client_id is null and p_email is null then
    insert into public.portal_clients as pending (name, enabled) values (p_name, false)
      on conflict ((lower(name))) where email is null
      do update set name = pending.name returning id into client;
  elsif p_client_id is null then
    insert into public.portal_clients (name, email) values (p_name, p_email)
      on conflict (email, name) do update set name = excluded.name returning id into client;
  else
    client := p_client_id;
  end if;
  insert into public.portal_projects (id, client_id, source_lead_id, title, kind)
    values (p_project_id, client, p_lead_id, p_title, p_kind)
    on conflict (id) do nothing returning id into project;
  if project is null then
    return (select id from public.portal_projects
      where id = p_project_id and client_id = client and kind = p_kind and title = p_title
      and source_lead_id is not distinct from p_lead_id);
  end if;
  insert into public.portal_items (project_id, title, detail, kind, stage)
    select project, item.title, item.detail, item.kind, item.stage
      from jsonb_to_recordset(p_items) as item(title text, detail text, kind text, stage text);
  insert into public.portal_updates (project_id, message, actor)
    values (project, 'Project created', 'kredance');
  return project;
end;
$$;

create or replace function public.portal_owner_client_access(p_session_hash text, p_client_id uuid, p_enabled boolean)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  update public.portal_clients set enabled = p_enabled where id = p_client_id and (not p_enabled or email is not null);
  return found;
end;
$$;

create or replace function public.portal_respond(
  p_session_hash text, p_item_id uuid, p_revision integer, p_action text,
  p_note text, p_link text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  item public.portal_items;
  activity text;
begin
  update public.portal_items i
  set stage = case when p_action = 'approve' then 'done' else 'kredance' end,
      client_note = nullif(p_note, ''), client_link = p_link, revision = i.revision + 1
  from public.portal_projects p, public.portal_clients c, public.portal_sessions s
  where i.id = p_item_id and i.revision = p_revision and i.stage = 'client'
    and p.id = i.project_id and not p.paused and c.id = p.client_id and c.enabled
    and s.email = c.email and s.session_hash = p_session_hash and s.expires_at > now()
    and (
      (i.kind = 'review' and (p_action = 'approve'
        or (p_action = 'request_changes' and nullif(btrim(p_note), '') is not null)))
      or (i.kind = 'materials' and p_action = 'submit'
        and (nullif(btrim(p_note), '') is not null or p_link is not null))
    )
  returning i.* into item;
  if not found then return false; end if;
  activity := case p_action when 'approve' then 'Approved: '
    when 'request_changes' then 'Requested changes: ' else 'Sent materials: ' end;
  insert into public.portal_updates (project_id, message, actor)
    values (item.project_id, activity || item.title, 'client');
  return true;
end;
$$;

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
    ), '[]'::jsonb)
  )
  from public.portal_projects p join public.portal_clients c on c.id = p.client_id
  where p.id = p_project_id;
$$;

create or replace function public.portal_owner_snapshot(p_session_hash text, p_project_id uuid, p_lead_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with selected as (
    select coalesce(p_project_id, (select id from public.portal_projects order by created_at desc, id limit 1)) as id
  )
  select jsonb_build_object(
    'clients', coalesce((select jsonb_agg(to_jsonb(c) order by c.name, c.id) from public.portal_clients c), '[]'::jsonb),
    'projects', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'title', p.title, 'kind', p.kind,
        'client_name', c.name) order by p.created_at desc, p.id)
      from public.portal_projects p join public.portal_clients c on c.id = p.client_id
    ), '[]'::jsonb),
    'project', public.portal_project_detail(selected.id),
    'reporting', (select to_jsonb(r) from public.portal_reporting_sources r where r.project_id = selected.id),
    'lead', (
      select jsonb_build_object('id', id, 'name', name, 'business_name', business_name,
        'email', email, 'service', service) from public.website_leads where id = p_lead_id
    )
  )
  from selected where public.dashboard_session_valid(p_session_hash);
$$;

create function public.portal_owner_save_results(
  p_session_hash text, p_project_id uuid, p_week_start date,
  p_traffic integer, p_leads integer, p_spend_cents integer, p_source text, p_currency text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  insert into public.portal_weekly_results (project_id, week_start, traffic, leads, spend_cents, source, currency, origin)
  select p.id, p_week_start, p_traffic, p_leads, p_spend_cents, nullif(btrim(p_source), ''), p_currency, 'manual'
  from public.portal_projects p
  where p.id = p_project_id and (p.kind = 'ads' or p_spend_cents is null)
  on conflict (project_id, week_start) do update
  set traffic = excluded.traffic, leads = excluded.leads,
      spend_cents = excluded.spend_cents, source = excluded.source, currency = excluded.currency, origin = 'manual';
  return found;
end;
$$;

create or replace function public.portal_owner_save_results(
  p_session_hash text, p_project_id uuid, p_week_start date,
  p_traffic integer, p_leads integer, p_spend_cents integer, p_source text
)
returns boolean language sql security invoker set search_path = ''
as $$
  select public.portal_owner_save_results(
    p_session_hash, p_project_id, p_week_start, p_traffic, p_leads, p_spend_cents, p_source, 'CAD'
  );
$$;

create function public.portal_owner_set_email(p_session_hash text, p_client_id uuid, p_email text)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  update public.portal_clients
  set email = p_email
  where id = p_client_id and email is null and not enabled
    and not exists (select 1 from public.portal_clients where email = p_email);
  return found;
exception when unique_violation then return false;
end;
$$;

create function public.portal_owner_pause_project(p_session_hash text, p_project_id uuid, p_paused boolean)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  update public.portal_projects set paused = p_paused where id = p_project_id;
  return found;
end;
$$;

create function public.portal_owner_set_reporting(
  p_session_hash text, p_project_id uuid, p_account_id text, p_hostname text,
  p_campaigns text[], p_event_name text, p_enabled boolean
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  insert into public.portal_reporting_sources as r
    (project_id, account_id, hostname, campaigns, event_name, enabled)
  select p.id, p_account_id, p_hostname, p_campaigns, p_event_name, p_enabled
  from public.portal_projects p
  where p.id = p_project_id
    and ((p.kind = 'ads' and cardinality(p_campaigns) > 0 and p_hostname is null)
      or (p.kind = 'website' and cardinality(p_campaigns) = 0 and p_hostname is not null))
  on conflict (project_id) do update set
    account_id = excluded.account_id, hostname = excluded.hostname, campaigns = excluded.campaigns,
    event_name = excluded.event_name, enabled = excluded.enabled, revision = r.revision + 1,
    last_sync_at = case when (r.account_id, r.hostname, r.campaigns, r.event_name)
      is not distinct from (excluded.account_id, excluded.hostname, excluded.campaigns, excluded.event_name)
      then r.last_sync_at end, last_error = null;
  return found;
end;
$$;

create function public.portal_enabled_reporting()
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object('kind', p.kind) order by r.project_id), '[]'::jsonb)
  from public.portal_reporting_sources r join public.portal_projects p on p.id = r.project_id
  where r.enabled and not p.paused;
$$;

create function public.portal_finish_reporting(
  p_project_id uuid, p_revision integer, p_week_start date, p_traffic integer,
  p_leads integer, p_spend_cents integer, p_currency text, p_error text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  project_kind text;
begin
  select p.kind into project_kind
  from public.portal_reporting_sources r join public.portal_projects p on p.id = r.project_id
  where r.project_id = p_project_id and r.enabled and r.revision = p_revision and not p.paused
  for update of r for share of p;
  if not found then return false; end if;
  if p_error is not null then
    update public.portal_reporting_sources set last_error = p_error where project_id = p_project_id;
    return true;
  end if;
  insert into public.portal_weekly_results as w
    (project_id, week_start, traffic, leads, spend_cents, source, currency, origin)
  values (p_project_id, p_week_start, p_traffic, p_leads, p_spend_cents,
    case project_kind when 'ads' then 'Meta Ads Manager' else 'Google Analytics 4' end,
    p_currency, case project_kind when 'ads' then 'meta' else 'ga4' end)
  on conflict (project_id, week_start) do update set
    traffic = excluded.traffic, leads = excluded.leads, spend_cents = excluded.spend_cents,
    source = excluded.source, currency = excluded.currency, origin = excluded.origin
  where w.origin <> 'manual';
  update public.portal_reporting_sources set last_sync_at = now(), last_error = null where project_id = p_project_id;
  return true;
end;
$$;

revoke all on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text,text),
  public.portal_owner_set_email(text,uuid,text),
  public.portal_owner_pause_project(text,uuid,boolean),
  public.portal_owner_set_reporting(text,uuid,text,text,text[],text,boolean),
  public.portal_enabled_reporting(),
  public.portal_finish_reporting(uuid,integer,date,integer,integer,integer,text,text)
  from public, anon, authenticated;
grant execute on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text,text),
  public.portal_owner_set_email(text,uuid,text),
  public.portal_owner_pause_project(text,uuid,boolean),
  public.portal_owner_set_reporting(text,uuid,text,text,text[],text,boolean),
  public.portal_enabled_reporting(),
  public.portal_finish_reporting(uuid,integer,date,integer,integer,integer,text,text)
  to service_role;



alter table public.portal_weekly_results
  add column result_metric text not null default 'leads'
    check (result_metric in ('leads', 'messaging_conversations'));

create function public.portal_owner_save_results(
  p_session_hash text, p_project_id uuid, p_week_start date,
  p_traffic integer, p_leads integer, p_spend_cents integer, p_source text, p_currency text, p_result_metric text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.dashboard_session_valid(p_session_hash) then return false; end if;
  if p_result_metric is null or p_result_metric not in ('leads', 'messaging_conversations')
    or (p_result_metric = 'messaging_conversations' and not exists (
      select 1 from public.portal_projects where id = p_project_id and kind = 'ads'
    )) then return false; end if;
  if not public.portal_owner_save_results(
    p_session_hash, p_project_id, p_week_start, p_traffic, p_leads, p_spend_cents, p_source, p_currency
  ) then return false; end if;
  update public.portal_weekly_results set result_metric = p_result_metric
  where project_id = p_project_id and week_start = p_week_start;
  return found;
end;
$$;

revoke all on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text,text,text)
  from public, anon, authenticated;
grant execute on function public.portal_owner_save_results(text,uuid,date,integer,integer,integer,text,text,text)
  to service_role;

create or replace function public.portal_finish_reporting(
  p_project_id uuid, p_revision integer, p_week_start date, p_traffic integer,
  p_leads integer, p_spend_cents integer, p_currency text, p_error text
)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare
  project_kind text;
  result_event text;
begin
  select p.kind, r.event_name into project_kind, result_event
  from public.portal_reporting_sources r join public.portal_projects p on p.id = r.project_id
  where r.project_id = p_project_id and r.enabled and r.revision = p_revision and not p.paused
  for update of r for share of p;
  if not found then return false; end if;
  if p_error is not null then
    update public.portal_reporting_sources set last_error = p_error where project_id = p_project_id;
    return true;
  end if;
  insert into public.portal_weekly_results as w
    (project_id, week_start, traffic, leads, spend_cents, source, currency, origin, result_metric)
  values (p_project_id, p_week_start, p_traffic, p_leads, p_spend_cents,
    case project_kind when 'ads' then 'Meta Ads Manager' else 'Google Analytics 4' end,
    p_currency, case project_kind when 'ads' then 'meta' else 'ga4' end,
    case when project_kind = 'ads' and result_event = 'onsite_conversion.messaging_conversation_started_7d'
      then 'messaging_conversations' else 'leads' end)
  on conflict (project_id, week_start) do update set
    traffic = excluded.traffic, leads = excluded.leads, spend_cents = excluded.spend_cents,
    source = excluded.source, currency = excluded.currency, origin = excluded.origin,
    result_metric = excluded.result_metric
  where w.origin <> 'manual';
  update public.portal_reporting_sources set last_sync_at = now(), last_error = null where project_id = p_project_id;
  return true;
end;
$$;


create table public.portal_preview_sessions (
  session_hash text primary key,
  email text not null check (email = lower(email) and char_length(email) between 3 and 254),
  expires_at timestamptz not null default (now() + interval '8 hours')
);
create index portal_preview_sessions_expiry_idx on public.portal_preview_sessions (expires_at);

alter table public.portal_preview_sessions enable row level security;
revoke all on public.portal_preview_sessions from public, anon, authenticated;
grant select, insert, delete on public.portal_preview_sessions to service_role;

-- The app calls this only after verifying the allowlisted email with Supabase Auth.
create function public.portal_preview_start_session(p_email text, p_session_hash text)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  delete from public.portal_preview_sessions where expires_at <= now();
  insert into public.portal_preview_sessions (session_hash, email) values (p_session_hash, p_email);
end;
$$;

create function public.portal_preview_end_session(p_session_hash text)
returns void language sql security invoker set search_path = ''
as $$
  delete from public.portal_preview_sessions where session_hash = p_session_hash;
$$;

create function public.portal_preview_snapshot(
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
    select p.id, p.title, p.kind, c.name as client_name, p.created_at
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
      select jsonb_agg(to_jsonb(p) - 'created_at' order by p.created_at desc, p.id)
      from selected_projects p
    ), '[]'::jsonb),
    'project', (
      select public.portal_project_detail(p.id) from selected_projects p
      where p_project_id is null or p.id = p_project_id
      order by p.created_at desc, p.id limit 1
    )
  )
  from signed_in;
$$;

revoke all on function public.portal_preview_start_session(text,text),
  public.portal_preview_end_session(text), public.portal_preview_snapshot(text,text[],uuid,uuid)
  from public, anon, authenticated;
grant execute on function public.portal_preview_start_session(text,text),
  public.portal_preview_end_session(text), public.portal_preview_snapshot(text,text[],uuid,uuid)
  to service_role;
