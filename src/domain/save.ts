import { freshState } from './defaults';
import { dayOf } from './day';
import type { DateKey } from './dates';
import { EVERY_DAY } from './catalog/meds';
import { LIFT_DAYS } from './catalog/workouts';
import type { DayLog, HorizonState, Med, SplitId } from './types';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The first edition had four workouts, A and B of each half. Now each half is one. */
const oneHalf = (name: string): SplitId => (name.startsWith('lower') ? 'lower' : 'upper');
const lifts = (old: DayLog['lifts']): DayLog['lifts'] => {
  const out: DayLog['lifts'] = {};
  for (const [name, session] of Object.entries(old)) {
    const id = oneHalf(name);
    const twin = out[id];
    out[id] = twin ? { ...twin, sets: { ...twin.sets, ...session.sets } } : session;
  }
  return out;
};

/** Reads a save file or a backup. Anything missing falls back to a default, anything foreign is refused. */
export const readSave = (raw: unknown, today: DateKey): HorizonState | null => {
  if (!isObj(raw) || raw.version !== 1 || !isObj(raw.days) || !isObj(raw.targets) || !Array.isArray(raw.meds)) return null;
  const base = freshState(today);
  const save = raw as unknown as HorizonState;
  if (typeof save.startedOn !== 'string' || !DATE.test(save.startedOn)) return null;
  const s: HorizonState = {
    ...base, ...save,
    targets: { ...base.targets, ...save.targets },
    profile: { ...base.profile, ...save.profile },
    settings: { ...base.settings, ...save.settings },
    run: { ...base.run, ...save.run },
    story: { ...base.story, ...save.story },
    splitOn: save.splitOn ?? '',
    bloods: Array.isArray(save.bloods) ? save.bloods : [],
    days: {},
  };
  // The sleep goal began as 7h30, became 8h, and is now the 7h adults need at least. A goal they picked themselves stays.
  if ((raw.edition === undefined && s.targets.sleepMin === 450) || ((raw.edition === undefined || s.edition < 9) && s.targets.sleepMin === 480)) s.targets.sleepMin = base.targets.sleepMin;
  if (s.edition < 3 || raw.edition === undefined) {
    s.split = oneHalf(String(raw.split));
    if (s.restSec === 90) s.restSec = 0;
  }
  // The step goal began at 8,000 and now climbs there. One they picked themselves stays.
  if ((raw.edition === undefined || s.edition < 8) && s.targets.steps === 8000) s.targets.steps = base.targets.steps;
  // For two days the calorie goal could follow the training by itself.
  const { kcalByTraining: _, ...settings } = s.settings as HorizonState['settings'] & { kcalByTraining?: boolean };
  s.settings = settings;
  // Meds had one of four fixed schedules before the weekdays could be picked.
  s.meds = s.meds.map((m) => {
    if (Array.isArray(m.days)) return m;
    const { schedule = '', ...med } = m as Med & { schedule?: string };
    return { ...med, days: schedule === 'Tue, Thu, Sat' ? [1, 3, 5] : schedule === 'Training days' ? LIFT_DAYS : EVERY_DAY };
  });
  s.edition = base.edition;
  for (const [date, day] of Object.entries(raw.days)) {
    if (!DATE.test(date) || !isObj(day)) continue;
    const read = { ...dayOf(s, date), ...(day as unknown as DayLog) };
    s.days[date] = { ...read, ...(date === today ? { targets: s.targets } : {}), lifts: lifts(read.lifts) };
  }
  return s;
};
