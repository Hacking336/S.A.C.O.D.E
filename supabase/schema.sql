-- =====================================================================
--  Campus Care — Supabase (PostgreSQL) schema
--  School Asset Condition Observation and Damage Evaluation
--  Mabini Colleges, Inc. — Daet, Camarines Norte
--
--  Run this whole file in the Supabase SQL Editor
--  (Dashboard -> SQL Editor -> New query -> Run).
-- =====================================================================

-- pgcrypto is optional: nothing in this schema needs it, and a minimal
-- PostgreSQL install (or the demo server) may not ship it. Never stop here.
do $$
begin
  create extension if not exists pgcrypto;
exception when others then
  raise notice 'pgcrypto not available, skipping (not required by this schema)';
end;
$$;

-- ---------------------------------------------------------------------
--  updated_at maintenance trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =====================================================================
--  1. USERS
-- =====================================================================
create table public.users (
  id            bigint generated always as identity primary key,
  auth_user_id  uuid,                       -- linked to auth.users when available
  full_name     text        not null,
  email         text        not null unique,
  role          text        not null default 'INSTRUCTOR'
                check (role in ('INSTRUCTOR', 'ADMIN', 'MAINTENANCE')),
  avatar_url    text,
  password_hash text,
  is_active     boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Link to Supabase Auth only when running inside Supabase.
do $$
begin
  if to_regclass('auth.users') is not null then
    alter table public.users
      add constraint users_auth_user_fk
      foreign key (auth_user_id) references auth.users (id) on delete set null;
  end if;
end;
$$;

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- =====================================================================
--  2. EQUIPMENT
-- =====================================================================
create table public.equipment (
  id             bigint generated always as identity primary key,
  equipment_code text        not null unique,     -- e.g. EQP-0001
  name           text        not null,
  category       text        not null,
  brand_model    text,
  serial_number  text,
  building       text,
  room           text,
  status         text        not null default 'Working'
                 check (status in ('Working', 'Damaged', 'Under Repair', 'Retired')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger equipment_set_updated_at
  before update on public.equipment
  for each row execute function public.set_updated_at();

-- =====================================================================
--  3. REPORTS
-- =====================================================================
create table public.reports (
  id             bigint generated always as identity primary key,
  report_code    text        not null unique,     -- e.g. REP-2025-0012
  reporter_id    bigint      not null references public.users (id) on delete cascade,
  reporter_name  text,
  equipment_id   bigint      references public.equipment (id) on delete set null,

  -- Denormalised so a report keeps its snapshot if the asset is edited later
  equipment_name text        not null,
  category       text        not null,
  brand_model    text,
  serial_number  text,

  building       text        not null,
  room           text        not null,

  damage_type    text        not null,
  priority       text        not null check (priority in ('Critical', 'High', 'Medium', 'Low')),
  status         text        not null default 'PENDING'
                 check (status in ('PENDING', 'IN PROGRESS', 'RESOLVED', 'CANCELLED')),
  description    text        not null,
  photo_urls     text[]      not null default '{}',
  assigned_to   bigint      references public.users (id) on delete set null,

  reported_at    timestamptz not null default now(),
  resolved_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger reports_set_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

-- The assignee's name in one read, for the admin report list.
create view public.reports_with_assignee as
  select r.*, u.full_name as assignee_name
  from public.reports r
  left join public.users u on u.id = r.assigned_to;

-- =====================================================================
--  4. REPORT HISTORY  (append-only audit trail / timeline)
-- =====================================================================
create table public.report_history (
  id             bigint generated always as identity primary key,
  report_id      bigint      not null references public.reports (id) on delete cascade,
  actor_id       bigint      references public.users (id) on delete set null,
  action         text        not null,
  previous_status text,
  new_status     text,
  created_at     timestamptz not null default now()
);

-- =====================================================================
--  5. ANNOUNCEMENTS
-- =====================================================================
create table public.announcements (
  id           bigint generated always as identity primary key,
  title        text        not null,
  content      text        not null,
  tone         text        not null default 'blue' check (tone in ('blue', 'red')),
  created_by   bigint      references public.users (id) on delete set null,
  published_at timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- =====================================================================
--  6. DIRECTORY  (accounts created in Admin -> Users & Roles)
--     One row per ID number; the account itself is JSON so the browser and
--     the hosted worker share one shape.
-- =====================================================================
create table if not exists public.directory (
  employee_id text        primary key,
  data        jsonb       not null,
  updated_at  timestamptz not null default now()
);

-- =====================================================================
--  INDEXES  (Postgres does NOT index foreign keys automatically)
--  The HashMap lookups in the Java backend are keyed on these columns.
-- =====================================================================
create index idx_reports_reporter_id   on public.reports (reporter_id);
create index idx_reports_equipment_id  on public.reports (equipment_id);
create index idx_reports_status        on public.reports (status);
create index idx_reports_priority      on public.reports (priority);
create index idx_reports_reported_at   on public.reports (reported_at desc);
create index idx_reports_room          on public.reports (room);
create index idx_reports_search        on public.reports (lower(equipment_name), lower(room));
create index idx_reports_assigned_to  on public.reports (assigned_to);

create index idx_history_report_id     on public.report_history (report_id, created_at);
create index idx_history_actor_id      on public.report_history (actor_id);

create index idx_equipment_room        on public.equipment (lower(room));
create index idx_equipment_category    on public.equipment (category);
create index idx_equipment_code        on public.equipment (equipment_code);

create index idx_announcements_pub     on public.announcements (published_at desc);
create index idx_announcements_creator on public.announcements (created_by);

-- =====================================================================
--  ROW LEVEL SECURITY
--  The Spring Boot backend connects with the service-role key, which
--  bypasses RLS. Everything else only sees its own rows.
--
--  A plain PostgreSQL server (the local demo database) has no Supabase
--  "authenticated" role, so create it when it is missing. Without this the
--  policies below make the whole script stop with an error.
-- =====================================================================
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
end;
$$;

alter table public.users          enable row level security;
alter table public.equipment      enable row level security;
alter table public.reports        enable row level security;
alter table public.report_history enable row level security;
alter table public.announcements  enable row level security;

-- Signed-in instructors: read the catalogue, manage only their own reports.
-- These policies need Supabase's auth.uid(). On a plain PostgreSQL server it
-- does not exist, so the block is skipped and the script still finishes.
do $$
begin
  if to_regprocedure('auth.uid()') is null then
    raise notice 'Supabase auth schema not found: skipping RLS policies (local database)';
    return;
  end if;

  execute $policy$
    create policy "instructors read equipment"
      on public.equipment for select
      to authenticated
      using (true)
  $policy$;

  execute $policy$
    create policy "instructors read own reports"
      on public.reports for select
      to authenticated
      using (reporter_id = (
        select id from public.users where auth_user_id = auth.uid()
      ))
  $policy$;

  execute $policy$
    create policy "instructors insert own reports"
      on public.reports for insert
      to authenticated
      with check (reporter_id = (
        select id from public.users where auth_user_id = auth.uid()
      ))
  $policy$;

  execute $policy$
    create policy "read announcements"
      on public.announcements for select
      to authenticated
      using (true)
  $policy$;
end;
$$;
