-- The same clock, with more patience: a server that was asleep can take longer than the usual few seconds to answer.
select cron.schedule('horizon-remind', '* * * * *', $$
  select net.http_post(
    url := 'https://horizon-climb.vercel.app/api/remind',
    headers := jsonb_build_object('content-type', 'application/json', 'authorization', 'Bearer ' || (select secret from public.horizon_clock)),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  )
  where exists (select 1 from public.horizon_ahead where next_at <= now())
$$);
