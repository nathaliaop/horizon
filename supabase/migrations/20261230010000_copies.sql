-- A copy of the save for each day it changed, kept for 14 days, to go back to when something goes wrong.
-- Row level security is on and has no policy: only the server gets in. Twice does no harm.
create table if not exists public.horizon_copies (
  id bigint generated always as identity primary key,
  email text not null,
  version bigint not null,
  data jsonb not null,
  at timestamptz not null default now()
);
alter table public.horizon_copies enable row level security;
revoke all on public.horizon_copies from anon, authenticated;
grant select, insert, delete on public.horizon_copies to service_role;
