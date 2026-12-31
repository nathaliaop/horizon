-- The private place for progress photos and videos, 50 MB a file. Nothing here lets the public key in: only the server opens it, with the secret key,
-- and hands out links that expire. Twice does no harm.
insert into storage.buckets (id, name, public, file_size_limit) values ('photos', 'photos', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
