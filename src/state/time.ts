import { useEffect, useState } from 'react';

/** Ticks once a second, only while something is really running. */
export const useNow = (running: boolean): number => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  return running ? Math.max(now, Date.now()) : now;
};
/** The time of day, moving on with every minute. */
export const useClock = (): Date => {
  const [at, setAt] = useState(() => new Date());
  useEffect(() => {
    const t = setTimeout(() => setAt(new Date()), 60_000 - (Date.now() % 60_000));
    return () => clearTimeout(t);
  }, [at]);
  return at;
};
