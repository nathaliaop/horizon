import type { Stopwatch } from './types';

export const newStopwatch = (): Stopwatch => ({ bankedMs: 0, startedAt: null });
export const elapsedMs = (s: Stopwatch | undefined, now: number): number =>
  s ? s.bankedMs + (s.startedAt === null ? 0 : Math.max(0, now - s.startedAt)) : 0;
export const start = (s: Stopwatch, now: number): Stopwatch => (s.startedAt === null ? { ...s, startedAt: now } : s);
export const pause = (s: Stopwatch, now: number): Stopwatch => ({ bankedMs: elapsedMs(s, now), startedAt: null });
export const toggle = (s: Stopwatch, now: number): Stopwatch => (s.startedAt === null ? start(s, now) : pause(s, now));
export const bank = (s: Stopwatch, minutes: number): Stopwatch => ({ ...s, bankedMs: s.bankedMs + minutes * 60_000 });
