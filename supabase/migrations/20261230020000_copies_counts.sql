-- How much there is in each copy, so that the list can say it without reading the copies. Twice does no harm.
alter table public.horizon_copies add column if not exists counts jsonb;
