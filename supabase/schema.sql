create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invitation_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('partner_a', 'partner_b')),
  joined_at timestamptz not null default now(),
  unique (couple_id, user_id)
);

create table if not exists public.repair_sessions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  conflict_theme text,
  started_by uuid references public.users(id) on delete set null,
  status text not null default 'in_progress' check (status in ('in_progress', 'paused', 'completed')),
  pause_return_time text,
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.repair_entries (
  id uuid primary key default gen_random_uuid(),
  repair_session_id uuid not null references public.repair_sessions(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  partner_role text not null check (partner_role in ('partner_a', 'partner_b')),
  what_happened text,
  felt text,
  needed text,
  repair_ask text,
  created_at timestamptz not null default now()
);

create table if not exists public.repair_reflections (
  id uuid primary key default gen_random_uuid(),
  repair_session_id uuid not null references public.repair_sessions(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  partner_role text not null check (partner_role in ('partner_a', 'partner_b')),
  heard_statement text,
  understanding_statement text,
  ownership_statement text,
  created_at timestamptz not null default now()
);

create table if not exists public.repair_agreements (
  id uuid primary key default gen_random_uuid(),
  repair_session_id uuid not null references public.repair_sessions(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  agreement_text text not null,
  conflict_theme text,
  ownership_partner_a text,
  ownership_partner_b text,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  appreciated text,
  need_today text,
  love_well_today text,
  protect_today text,
  created_at timestamptz not null default now()
);

create table if not exists public.pattern_insights (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  repair_session_id uuid references public.repair_sessions(id) on delete cascade,
  pattern_name text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

alter table public.users enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.repair_sessions enable row level security;
alter table public.repair_entries enable row level security;
alter table public.repair_reflections enable row level security;
alter table public.repair_agreements enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.pattern_insights enable row level security;

create policy "members can read their user profile" on public.users
for select using (auth.uid() = id);

create policy "members can manage their user profile" on public.users
for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "couple members can read couples" on public.couples
for select using (
  exists (
    select 1 from public.couple_members cm
    where cm.couple_id = couples.id and cm.user_id = auth.uid()
  )
);

create policy "authenticated users can create couples" on public.couples
for insert with check (auth.uid() = created_by);

create policy "couple members can read membership" on public.couple_members
for select using (user_id = auth.uid() or exists (
  select 1 from public.couple_members cm
  where cm.couple_id = couple_members.couple_id and cm.user_id = auth.uid()
));

create policy "authenticated users can create membership" on public.couple_members
for insert with check (user_id = auth.uid());

create policy "couple members can access repair sessions" on public.repair_sessions
for all using (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = repair_sessions.couple_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = repair_sessions.couple_id and cm.user_id = auth.uid()
));

create policy "couple members can access repair entries" on public.repair_entries
for all using (exists (
  select 1
  from public.repair_sessions rs
  join public.couple_members cm on cm.couple_id = rs.couple_id
  where rs.id = repair_entries.repair_session_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1
  from public.repair_sessions rs
  join public.couple_members cm on cm.couple_id = rs.couple_id
  where rs.id = repair_entries.repair_session_id and cm.user_id = auth.uid()
));

create policy "couple members can access repair reflections" on public.repair_reflections
for all using (exists (
  select 1
  from public.repair_sessions rs
  join public.couple_members cm on cm.couple_id = rs.couple_id
  where rs.id = repair_reflections.repair_session_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1
  from public.repair_sessions rs
  join public.couple_members cm on cm.couple_id = rs.couple_id
  where rs.id = repair_reflections.repair_session_id and cm.user_id = auth.uid()
));

create policy "couple members can access repair agreements" on public.repair_agreements
for all using (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = repair_agreements.couple_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = repair_agreements.couple_id and cm.user_id = auth.uid()
));

create policy "couple members can access daily checkins" on public.daily_checkins
for all using (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = daily_checkins.couple_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = daily_checkins.couple_id and cm.user_id = auth.uid()
));

create policy "couple members can access pattern insights" on public.pattern_insights
for all using (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = pattern_insights.couple_id and cm.user_id = auth.uid()
)) with check (exists (
  select 1 from public.couple_members cm
  where cm.couple_id = pattern_insights.couple_id and cm.user_id = auth.uid()
));
