import type { Action } from './actions';
import { clockOf, toKey, weekStart, type DateKey } from './dates';
import { ageOn } from './body';
import { dayOf } from './day';
import { slotFor } from './run';
import { putWeight } from './water';
import type { Activity, CardioLog, DayLog, Effort, HorizonState, Id, Surface } from './types';

/** What the watch saved, as Health Connect hands it over. Times are milliseconds. */
export interface WatchSleep { id: Id; start: number; end: number }
export type WatchKind = 'run' | 'treadmill' | 'walk' | 'hike' | 'bike' | 'elliptical' | 'stairs' | 'other';
export interface WatchWorkout extends WatchSleep { kind: WatchKind; km?: number; bpm?: number }
export interface WatchData { sleeps: WatchSleep[]; workouts: WatchWorkout[]; steps?: { date: DateKey; count: number }[]; /** From the scale, through its own app. */ weights?: { at: number; kg: number }[]; /** Which version of the app on the phone sent it. */ phone?: number }

const KINDS: Partial<Record<WatchKind, { activity: Activity; title: string; surface?: Surface }>> = {
  run: { activity: 'Run', title: 'Run', surface: 'Street' }, treadmill: { activity: 'Run', title: 'Run', surface: 'Treadmill' },
  walk: { activity: 'Brisk walk', title: 'Walk', surface: 'Street' }, hike: { activity: 'Brisk walk', title: 'Hike', surface: 'Street' },
  bike: { activity: 'Bike', title: 'Bike' }, elliptical: { activity: 'Elliptical', title: 'Elliptical' }, stairs: { activity: 'Stairs', title: 'Stairs' },
};
const MIN = 60_000;
const minutes = (x: WatchSleep) => Math.round((x.end - x.start) / MIN);
const dayAt = (ms: number): DateKey => toKey(new Date(ms));
/** The same workout, written down twice: once by them and once by the watch. */
const same = (a: number, b: number) => Math.abs(a - b) <= Math.max(8, Math.max(a, b) * 0.3);

/** One night per morning. Pieces less than an hour apart are one night, and a nap is not a night. */
export const nightsOf = (sleeps: readonly WatchSleep[]): Record<DateKey, WatchSleep> => {
  const joined: WatchSleep[] = [];
  for (const x of [...sleeps].filter((s) => s.end > s.start).sort((a, b) => a.start - b.start)) {
    const last = joined.at(-1);
    if (last && x.start - last.end < 60 * MIN) last.end = Math.max(last.end, x.end); else joined.push({ ...x });
  }
  const nights: Record<DateKey, WatchSleep> = {};
  for (const x of joined) {
    const length = minutes(x);
    const old = nights[dayAt(x.end)];
    if (length >= 180 && length <= 960 && (!old || minutes(old) < length)) nights[dayAt(x.end)] = x;
  }
  return nights;
};

/** Average heart rate against the usual 220 minus age. Without either, a workout counts as easy. */
const effortOf = (bpm: number | undefined, age: number | undefined): Effort => {
  const share = bpm && age ? bpm / (220 - age) : 0;
  return share >= 0.8 ? 'Hard' : share >= 0.72 ? 'Moderate' : 'Easy';
};
const extras = (w: WatchWorkout) => ({ ...(w.km && w.km >= 0.1 ? { km: Math.round(w.km * 10) / 10 } : {}), ...(w.bpm && w.bpm >= 40 && w.bpm <= 230 ? { bpm: Math.round(w.bpm) } : {}) });

const asLog = (s: HorizonState, w: WatchWorkout, date: DateKey): CardioLog | null => {
  const kind = KINDS[w.kind];
  if (!kind) return null;
  const effort = effortOf(w.bpm, ageOn(s.profile, date));
  const zone = effort === 'Hard' ? 'VO2' : 'Z2';
  // A run long enough for this week's plan fills the next open day of it. Walks never do.
  const open = kind.activity === 'Run' && zone === 'Z2' && weekStart(date) === s.run.monday ? slotFor(s, date, zone, minutes(w)) : undefined;
  return {
    // The same on every device, so that two of them never write it down twice.
    id: `watch-${w.id}`, watch: w.id, title: open?.title ?? kind.title, zone, activity: kind.activity, ...(kind.surface ? { surface: kind.surface } : {}),
    minutes: minutes(w), effort, ...extras(w), ...(open ? { plan: { slot: open.id, week: s.run.week } } : {}),
  };
};
/** Cardio they already timed on a machine after lifting. */
const onMachine = (d: DayLog, length: number) => Object.values(d.lifts).some((x) => Object.values(x.cardio).some((c) => c.bankedMs > 0 && same(c.bankedMs / MIN, length)));

/** Fills in what the watch knows. Anything typed by hand always wins, and nothing comes in twice. */
export const takeWatch = (data: WatchData): Action => (before, { today }) => {
  let s = before;
  const put = (date: DateKey, d: DayLog) => { s = { ...s, days: { ...s.days, [date]: d } }; };
  const wanted = (date: DateKey) => date >= s.startedOn && date <= today;
  for (const [date, x] of Object.entries(nightsOf(data.sleeps))) {
    const d = dayOf(s, date);
    const [bed, wake] = [clockOf(new Date(x.start)), clockOf(new Date(x.end))];
    if (!wanted(date) || (d.sleep && (!d.sleep.watch || (d.sleep.bed === bed && d.sleep.wake === wake)))) continue;
    put(date, { ...d, sleep: { bed, wake, quality: d.sleep?.quality ?? 'Good', watch: true } });
  }
  for (const { date, count } of data.steps ?? []) {
    const d = dayOf(s, date);
    if (!wanted(date) || count < 1 || d.watchSteps === count || (d.steps !== undefined && d.steps !== d.watchSteps)) continue;
    put(date, { ...d, steps: count, watchSteps: count });
  }
  // The first of the day is the one before breakfast, and the one that compares.
  const weighed = new Set<DateKey>();
  for (const w of [...data.weights ?? []].sort((a, b) => a.at - b.at)) {
    const date = dayAt(w.at);
    if (weighed.has(date) || w.kg < 25 || w.kg > 250) continue;
    weighed.add(date);
    const { weightKg, watchKg } = dayOf(s, date);
    const kg = Math.round(w.kg * 10) / 10;
    if (!wanted(date) || watchKg === kg || (weightKg !== undefined && weightKg !== watchKg)) continue;
    s = putWeight(s, date, kg, today);
    put(date, { ...dayOf(s, date), watchKg: kg });
  }
  const seen = new Set(s.seen);
  for (const w of [...data.workouts].sort((a, b) => a.start - b.start)) {
    const date = dayAt(w.start);
    if (seen.has(w.id) || !wanted(date) || minutes(w) < 10) continue;
    const d = dayOf(s, date);
    const twin = d.cardio.find((c) => !c.watch && same(c.minutes, minutes(w)));
    const log = twin || onMachine(d, minutes(w)) ? null : asLog(s, w, date);
    if (twin) put(date, { ...d, cardio: d.cardio.map((c) => (c === twin ? { ...extras(w), ...c, watch: w.id } : c)) });
    else if (log) put(date, { ...d, cardio: [...d.cardio, log] });
    seen.add(w.id);
  }
  return s === before && seen.size === before.seen.length ? before : { ...s, seen: [...seen].slice(-300) };
};
/** Typing a session the watch already brought keeps one entry: their words, with the watch's numbers where they left a gap. */
export const joinWatch = (list: readonly CardioLog[], typed: CardioLog): CardioLog[] => {
  const twin = list.find((c) => c.watch && !c.typed && same(c.minutes, typed.minutes));
  if (!twin) return [...list, typed];
  const { km, bpm, watch } = twin;
  return list.map((c) => (c === twin ? { ...(km ? { km } : {}), ...(bpm ? { bpm } : {}), ...typed, ...(watch ? { watch } : {}), typed: true } : c));
};
