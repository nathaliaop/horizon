-- Every minute, and only when a reminder is due, this tells the server to send it.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net;
select cron.schedule('horizon-remind', '* * * * *', $$
  select net.http_post(
    url := 'https://horizon-climb.vercel.app/api/remind',
    headers := jsonb_build_object('content-type', 'application/json', 'authorization', 'Bearer ' || (select secret from public.horizon_clock)),
    body := '{}'::jsonb
  )
  where exists (select 1 from public.horizon_ahead where next_at <= now())
$$);
