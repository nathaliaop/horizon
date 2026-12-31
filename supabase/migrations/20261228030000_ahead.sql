-- What the coming days hold: the reminders to send, the phones to send them to, and what the app on the watch shows.
-- Row level security is on and has no policy: only the server gets in. Twice does no harm.
create table if not exists public.horizon_ahead (
  email text primary key,
  days jsonb not null default '{}',
  alarms jsonb not null default '[]',
  next_at timestamptz,
  phones jsonb not null default '[]',
  push_keys jsonb,
  key_hash text,
  code_hash text,
  code_until timestamptz,
  code_tries int not null default 0
);
-- What was tapped on the watch and the phone has not taken in yet.
create table if not exists public.horizon_said (
  id text primary key,
  email text not null,
  date text not null,
  data jsonb not null,
  at timestamptz not null default now()
);
-- The word with which the clock below proves itself to the server. Made here, and never seen by anyone.
create table if not exists public.horizon_clock (
  id int primary key default 1 check (id = 1),
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into public.horizon_clock default values on conflict do nothing;

alter table public.horizon_ahead enable row level security;
alter table public.horizon_said enable row level security;
alter table public.horizon_clock enable row level security;
revoke all on public.horizon_ahead, public.horizon_said, public.horizon_clock from anon, authenticated;
grant select, insert, update, delete on public.horizon_ahead, public.horizon_said to service_role;
grant select on public.horizon_clock to service_role;
