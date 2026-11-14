-- 0001_init.sql — esquema base de Zirkus-Stunden
-- Cómo correrlo: Supabase → SQL Editor → pegar completo → Run (una sola vez).
--
-- Decisiones que este archivo asume:
--   * "Enable Data API" = ON, "Automatically expose new tables" = OFF, "Enable automatic RLS" = ON.
--     Por eso los GRANT son explícitos y `anon` no recibe nada: la anon key es pública.
--   * Todo se filtra por dueño: `orgs.owner_id = auth.uid()`.
--   * El profesor de reemplazo puede ver y aceptar sólo sus propias solicitudes.

begin;

-- ---------------------------------------------------------------- perfiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Un perfil por cuenta; se crea solo con el trigger de alta.';

-- Alta automática del perfil cuando se registra una cuenta.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- asociaciones
create table if not exists public.orgs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  place text not null default '',
  contact text not null default '',
  owner_name text not null default '',
  phone text not null default '',
  rate numeric(10, 2) not null default 0 check (rate >= 0),
  deadline_day int not null default 10 check (deadline_day between 1 and 28),
  created_at timestamptz not null default now(),
  unique (owner_id, name)
);

create index if not exists orgs_owner_idx on public.orgs (owner_id);

-- ---------------------------------------------------------------- profesores
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  first_name text not null,
  full_name text not null,
  availability text not null default '',
  phone text not null default '',
  -- Se completa cuando el profesor crea su cuenta: habilita el acceso a sus solicitudes.
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists teachers_org_idx on public.teachers (org_id);
create index if not exists teachers_user_idx on public.teachers (user_id);

-- ---------------------------------------------------------------- días dictados
create table if not exists public.days (
  org_id uuid not null references public.orgs (id) on delete cascade,
  day date not null,
  hours numeric(4, 2) not null check (hours > 0 and hours <= 12),
  note text,
  updated_at timestamptz not null default now(),
  primary key (org_id, day)
);

create index if not exists days_org_day_idx on public.days (org_id, day);

-- ---------------------------------------------------------------- reemplazos
create table if not exists public.absences (
  org_id uuid not null references public.orgs (id) on delete cascade,
  day date not null,
  teacher_id uuid not null references public.teachers (id) on delete restrict,
  status text not null default 'requested' check (status in ('requested', 'taken')),
  created_at timestamptz not null default now(),
  primary key (org_id, day)
);

create index if not exists absences_teacher_pending_idx
  on public.absences (teacher_id)
  where status = 'requested';

-- ---------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.orgs enable row level security;
alter table public.teachers enable row level security;
alter table public.days enable row level security;
alter table public.absences enable row level security;

-- Perfiles: cada cuenta ve y edita el suyo.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Asociaciones: sólo el dueño.
drop policy if exists orgs_owner_all on public.orgs;
create policy orgs_owner_all on public.orgs
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- Profesores: los ve el dueño de la organización; el propio profesor se ve a sí mismo.
drop policy if exists teachers_owner_all on public.teachers;
create policy teachers_owner_all on public.teachers
  for all to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid()))
  );

-- Días: sólo el dueño de la organización.
drop policy if exists days_owner_all on public.days;
create policy days_owner_all on public.days
  for all to authenticated
  using (exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid())));

-- Reemplazos: el dueño manda; el profesor asignado ve el suyo y puede aceptarlo o retirarlo.
drop policy if exists absences_owner_all on public.absences;
create policy absences_owner_all on public.absences
  for all to authenticated
  using (exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.orgs o where o.id = org_id and o.owner_id = (select auth.uid())));

drop policy if exists absences_teacher_read on public.absences;
create policy absences_teacher_read on public.absences
  for select to authenticated
  using (exists (
    select 1 from public.teachers t
    where t.id = teacher_id and t.user_id = (select auth.uid())
  ));

drop policy if exists absences_teacher_accept on public.absences;
create policy absences_teacher_accept on public.absences
  for update to authenticated
  using (exists (
    select 1 from public.teachers t
    where t.id = teacher_id and t.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.teachers t
    where t.id = teacher_id and t.user_id = (select auth.uid())
  ));

-- ---------------------------------------------------------------- GRANTs explícitos
-- "Automatically expose new tables" está apagado: sin esto, supabase-js devuelve permission denied.
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.orgs to authenticated;
grant select, insert, update, delete on public.teachers to authenticated;
grant select, insert, update, delete on public.days to authenticated;
grant select, insert, update, delete on public.absences to authenticated;

-- `anon` (sin sesión) no recibe grants sobre tablas: la anon key no habilita datos.

revoke all on public.profiles from anon;
revoke all on public.orgs from anon;
revoke all on public.teachers from anon;
revoke all on public.days from anon;
revoke all on public.absences from anon;

commit;

-- ---------------------------------------------------------------- verificación rápida
-- Después de correrlo, en el SQL Editor:
--   select tablename, rowsecurity from pg_tables where schemaname = 'public';
--     → las 5 tablas con rowsecurity = true
--   select * from public.orgs;  -- con una cuenta real: sólo las propias
