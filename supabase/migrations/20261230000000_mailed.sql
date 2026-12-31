-- Which version of the save the last backup email had, so that the next one goes out only when there is something newer. Twice does no harm.
alter table public.horizon_saves add column if not exists mailed_version bigint not null default 0;
