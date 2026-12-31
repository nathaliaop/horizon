-- What the watch counted, brought by the small Android app, and the fingerprint of the key that lets that app in.
-- Row level security is on and has no policy: only the server gets in. Twice does no harm.
create table if not exists public.horizon_watch (
  email text primary key,
  key_hash text not null,
  data jsonb,
  updated_at timestamptz
);
alter table public.horizon_watch enable row level security;
revoke all on public.horizon_watch from anon, authenticated;
grant select, insert, update, delete on public.horizon_watch to service_role;
