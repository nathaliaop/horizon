import { useSyncExternalStore } from 'react';

/** One countdown at a time. It lives outside the screens, so it keeps going when she looks elsewhere. `over` stays up from the end until the next start or reset. */
export interface Countdown { total: number; left: number; running: boolean; over: boolean; /** What is being timed. */ tag: string }
const make = (onEnd: () => void) => {
  let value: Countdown = { total: 90, left: 90, running: false, over: false, tag: '' };
  let endsAt = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  const watchers = new Set<() => void>();
  const set = (v: Partial<Countdown>) => { value = { ...value, ...v }; for (const w of watchers) w(); };
  const stop = () => { clearInterval(timer); timer = undefined; };
  const tick = () => {
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (left > 0) { if (left !== value.left) set({ left }); return; }
    stop();
    set({ left: value.total, running: false, over: true });
    onEnd();
  };
  return {
    start: (total = value.total, from = total, tag = '') => { stop(); endsAt = Date.now() + from * 1000; set({ total, left: from, running: true, over: false, tag }); timer = setInterval(tick, 200); },
    pause: () => { stop(); set({ running: false }); },
    reset: (total = value.total) => { stop(); set({ total, left: total, running: false, over: false, tag: '' }); },
    use: () => useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => value),
    get: () => value,
  };
};
const ring = () => { try { navigator.vibrate?.([80, 60, 80]); } catch { /* not supported */ } };
export const restTimer = make(ring);
export const holdTimer = make(ring);
