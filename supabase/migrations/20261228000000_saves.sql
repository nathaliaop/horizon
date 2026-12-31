-- Supabase runs this by itself once the repository is connected. It can also be pasted by hand: SQL Editor, New query, Run. Twice does no harm.
-- Row level security is on and has no policy, so the public key of the app reads nothing: only the server gets in, with the secret key.
create table if not exists public.horizon_saves (
  email text primary key,
  version bigint not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.horizon_saves enable row level security;
revoke all on public.horizon_saves from anon, authenticated;
grant select, insert, update on public.horizon_saves to service_role;
