import { weekFor, type PlanSlot, type PlanWeek } from './catalog/running';
import { planFor } from './catalog/cardio';
import { routineOn } from './pace';
import { coversRun, slotFor, weekOf } from './run';
import { splitFor, splitOf } from './catalog/workouts';
import { weekday, weekStart, type DateKey } from './dates';
import { dayOf, lastSession, roomForCan } from './day';
import type { Hero } from './game/hero';
import { flameLog, flamesAt, heartsOn } from './game/readiness';
import { playEvent, rollAgain, savable, takeRoll } from './game/story';
import { journeyOf } from './game/journey';
import { newId } from './ids';
import { resized } from './nutrition';
import { joinWatch } from './watch';
import { bank, elapsedMs, newStopwatch, pause, toggle } from './stopwatches';
import { newGoal } from './keep';
import { followWeight, putWeight } from './water';
import type { BloodTest } from './blood';
import type { Activity, GymNote, Play, RunOn, Surface, Zone,
  Assessment, Method, BodyNote, CardioLog, CareId, CheckIn, DayLog, FoodEntry, HorizonState, Id, LiftSession, CardioId, CardioKey, CardioPlan,
  MealName, Med, Plate, Profile, SetLog, Settings, Sleep, SplitId, Targets,
} from './types';

/** Every change to the save file is one of these pure functions. */
export type Action = (s: HorizonState, at: { today: DateKey; now: number }) => HorizonState;

const onDay = (change: (d: DayLog, s: HorizonState, today: DateKey, now: number) => DayLog): Action => (s, { today, now }) => ({
  ...s, days: { ...s.days, [today]: change(dayOf(s, today), s, today, now) },
});
const flip = <T>(list: readonly T[], item: T): T[] => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export const addWater = (ml: number) => onDay((d) => ({ ...d, waterMl: Math.min(6000, Math.max(0, d.waterMl + ml)) }));
export const toggleMed = (id: Id) => onDay((d) => ({ ...d, meds: flip(d.meds, id) }));
export const toggleCare = (id: CareId) => onDay((d) => ({ ...d, care: flip(d.care, id) }));
export const toggleNote = (n: BodyNote) => onDay((d) => ({ ...d, notes: flip(d.notes, n) }));
export const checkIn = (part: CheckIn) => onDay((d) => ({ ...d, checkIn: { ...d.checkIn, ...part } }));
export const logSleep = (sleep: Sleep) => onDay((d) => ({ ...d, sleep }));
export const addCan = (clock: string) => onDay((d) => (roomForCan(d) ? { ...d, cans: [...d.cans, clock] } : d));
export const removeCan = onDay((d) => ({ ...d, cans: d.cans.slice(0, -1) }));

export const addFood = (meal: MealName, items: readonly Omit<FoodEntry, 'id'>[]) => onDay((d) => ({
  ...d, meals: { ...d.meals, [meal]: [...(d.meals[meal] ?? []), ...items.map((i) => ({ ...i, id: newId() }))] },
}));
/** The photo stays with the meal, whether the AI has already seen it or not. */
export const addPlate = (plate: Plate) => onDay((d) => ({ ...d, plates: [...(d.plates ?? []), plate] }));
export const removePlate = (id: Id) => onDay((d) => ({ ...d, plates: (d.plates ?? []).filter((p) => p.id !== id) }));
/** What the AI saw in a photo that had to wait. The ids come from the photo, so two devices that both asked write it down once. */
export const answerPlate = (id: Id, items: readonly Omit<FoodEntry, 'id'>[]) => onDay((d) => {
  const plate = d.plates?.find((p) => p.id === id && p.look === 'wait');
  if (!plate) return d;
  const { look: _, ...seen } = plate;
  return {
    ...d, plates: d.plates!.map((p) => (p === plate ? { ...seen, ...(items.length ? {} : { look: 'none' as const }) } : p)),
    meals: { ...d.meals, [plate.meal]: [...(d.meals[plate.meal] ?? []), ...items.map((x, i) => ({ ...x, id: `${id}-${i}` }))] },
  };
});
export const removeFood = (meal: MealName, id: Id) => onDay((d) => ({
  ...d, meals: { ...d.meals, [meal]: (d.meals[meal] ?? []).filter((f) => f.id !== id) },
}));
export const resizeFood = (meal: MealName, id: Id, grams: number) => onDay((d) => ({
  ...d, meals: { ...d.meals, [meal]: (d.meals[meal] ?? []).map((f) => (f.id === id ? { ...f, ...resized(f, grams) } : f)) },
}));

/** Opens with last time's weights and reps, all unticked. */
export const openSession = (s: HorizonState, split: SplitId, today: DateKey): LiftSession => {
  const existing = dayOf(s, today).lifts[split];
  const plan = splitOf(split).exercises;
  if (existing && plan.every((e) => existing.sets[e.id])) return existing;
  const last = lastSession(s, split, today)?.session;
  const sets = Object.fromEntries(plan.map((e) => [e.id, existing?.sets[e.id] ?? Array.from({ length: e.sets }, (_, i): SetLog => {
    const old = last?.sets[e.id]?.[i];
    return { kg: old?.kg ?? e.kg, reps: old?.reps ?? e.reps, done: false };
  })]));
  return existing ? { ...existing, sets } : { sets, clock: newStopwatch(), stretch: false, cardio: {} };
};
const onSession = (split: SplitId, change: (x: LiftSession, now: number) => LiftSession) =>
  onDay((d, s, today, now) => ({ ...d, lifts: { ...d.lifts, [split]: change(openSession(s, split, today), now) } }));

export const editSet = (split: SplitId, exercise: Id, index: number, part: Partial<SetLog>) => onSession(split, (x, now) => {
  const sets = { ...x.sets, [exercise]: (x.sets[exercise] ?? []).map((q, i) => (i === index ? { ...q, ...part } : q)) };
  const all = Object.values(sets).flat();
  const finished = all.every((q) => q.done);
  const begun = part.done && x.clock.startedAt === null && x.clock.bankedMs === 0;
  return { ...x, sets, ...(part.done && { lastSetMs: elapsedMs(x.clock, now) }), clock: finished ? pause(x.clock, now) : begun ? toggle(x.clock, now) : x.clock };
});
/** Ticks whole exercises on a day gone by, where no clock should start. */
export const tickExercises = (split: SplitId, ids: readonly Id[], done: boolean) => onSession(split, (x) => ({
  ...x, sets: Object.fromEntries(Object.entries(x.sets).map(([id, sets]) => [id, ids.includes(id) ? sets.map((q) => ({ ...q, done })) : sets])),
}));
/** Cardio forgotten on a day gone by. It fills the session of the plan it is long enough for. */
export const logPast = (activity: Activity, zone: 'Z2' | 'VO2', minutes: number): Action => (s, at) => {
  const slot = slotFor(s, at.today, zone, minutes);
  const log = { title: activity, activity, zone, minutes, effort: zone === 'VO2' ? 'Hard' as const : 'Easy' as const };
  return (slot ? logPlanned(slot, weekOf(s, at.today), minutes, { activity }) : logCardio(log))(s, at);
};
export const toggleClock = (split: SplitId) => onSession(split, (x, now) => ({ ...x, clock: toggle(x.clock, now) }));
/** Puts the session time right, and stops the clock if it was still going. */
export const fixClock = (split: SplitId, minutes: number) => onSession(split, (x) => ({ ...x, clock: { bankedMs: Math.max(0, minutes) * 60_000, startedAt: null } }));
export const addMachineTime = (split: SplitId, m: CardioKey, minutes: number) =>
  onSession(split, (x) => ({ ...x, cardio: { ...x.cardio, [m]: bank(x.cardio[m] ?? newStopwatch(), minutes) } }));
/** Null goes back to the suggested numbers. */
export const setCardioPlan = (id: CardioId, plan: CardioPlan | null): Action => (s) => {
  const { [id]: _old, ...rest } = s.cardioPlans;
  return { ...s, cardioPlans: plan ? { ...rest, [id]: plan } : rest };
};
export const pickSplit = (split: SplitId): Action => (s, { today }) => ({ ...s, split, splitOn: today });
export const setRest = (restSec: HorizonState['restSec']): Action => (s) => ({ ...s, restSec });
export const toggleAutoRest: Action = (s) => ({ ...s, autoRest: !s.autoRest });

/** Ticks the given sets of a stability move. The move counts once all of them are done. */
export const setMove = (id: Id, sets: readonly boolean[]) => onDay(({ moves: { [id]: _old, ...others } = {}, ...d }) => {
  const moves = sets.some(Boolean) ? { ...others, [id]: [...sets] } : others;
  const rest = d.mobility.filter((x) => x !== id);
  return { ...d, mobility: sets.every(Boolean) ? [...rest, id] : rest, ...(Object.keys(moves).length ? { moves } : {}) };
});
/** What the phone or the watch counted. Null takes it back. */
export const logSteps = (steps: number | null, date: DateKey): Action => (s) => {
  const { steps: _, ...day } = dayOf(s, date);
  return { ...s, days: { ...s.days, [date]: steps === null ? day : { ...day, steps } } };
};
export const setGym = (id: Id, part: GymNote): Action => (s) => ({ ...s, gym: { ...s.gym, [id]: { ...s.gym[id], ...part } } });
export const logCardio = (log: Omit<CardioLog, 'id'>) => onDay((d) => ({ ...d, cardio: joinWatch(d.cardio, { ...log, id: newId() }) }));
/** A session of the plan has nothing to fill in: it goes in for as long as it lasted, and ticks the plan off once most of it was done. */
export const logPlanned = (slot: PlanSlot, week: PlanWeek, ran: number, more: Partial<Pick<CardioLog, 'activity' | 'surface' | 'km'>> = {}) => logCardio({
  title: slot.zone === 'Z2' && more.activity && more.activity !== slot.activity ? more.activity : slot.title, zone: slot.zone, activity: slot.activity, minutes: ran, ...more,
  effort: slot.zone === 'VO2' ? 'Hard' : 'Easy', ...(coversRun(weekFor(week, slot), slot.zone, ran) ? { plan: { slot: slot.id, week: week.week } } : {}),
});
/** A game has no speed, so what was played says what it was worth. */
export const logPlay = (activity: Play, minutes: number, zone: Zone, played = '') => logCardio({ title: activity, activity, minutes, zone, ...(played && { played }), effort: zone === 'VO2' ? 'Hard' : zone === 'Z2' ? 'Moderate' : 'Easy' });
/** The fast and the easy number of the runs, the stairs or the bike. Null goes back to the suggestion. */
export const setSpeeds = (on: RunOn, speeds: { fast: number; easy: number } | null): Action => (s, ctx) => {
  const r = routineOn(on);
  const plan = planFor(s, r);
  return setCardioPlan(r.id, speeds && { ...plan, main: { ...plan.main, a: speeds.fast }, slow: { ...(plan.slow ?? plan.warm), a: speeds.easy } })(s, ctx);
};
export const removeCardio = (date: DateKey, id: Id): Action => (s) => {
  const d = s.days[date];
  return d ? { ...s, days: { ...s.days, [date]: { ...d, cardio: d.cardio.filter((c) => c.id !== id) } } } : s;
};
export const startRun = (slot: Id): Action => (s, { now, today }) => ({ ...s, live: { on: today, slot, week: s.run.week, watch: toggle(newStopwatch(), now) } });
export const toggleRun: Action = (s, { now }) => (s.live ? { ...s, live: { ...s.live, watch: toggle(s.live.watch, now) } } : s);
/** On to the next part, leaving out what was left of this one. */
export const skipPart = (sec: number, km: number): Action => (s) => (s.live ? { ...s, live: { ...s.live, skipped: (s.live.skipped ?? 0) + sec, skippedKm: (s.live.skippedKm ?? 0) + km } } : s);
export const setRunOn = (slot: Id, on: Surface): Action => (s) => ({ ...s, runOn: { ...s.runOn, [slot]: on } });
export const endRun: Action = (s) => ({ ...s, live: null });
export const toggleRepeatWeek: Action = (s) => ({ ...s, run: { ...s.run, repeat: !s.run.repeat } });

export const logWeight = (weightKg: number, on?: DateKey): Action => (s, { today }) => putWeight(s, on ?? today, weightKg, today);
/** Goes on the day it was taken, which can be long ago when it comes from a file. */
export const logAssessment = (a: Assessment, on?: DateKey): Action => (s, { today }) => {
  const date = on ?? today;
  const d = dayOf(s, date);
  return { ...s, days: { ...s.days, [date]: { ...d, assessments: [...d.assessments.filter((x) => x.method !== a.method), a] } } };
};
export const removeAssessment = (method: Method, date: DateKey): Action => (s) => {
  const d = s.days[date];
  return d ? { ...s, days: { ...s.days, [date]: { ...d, assessments: d.assessments.filter((x) => x.method !== method) } } } : s;
};

/** New goals apply from today on. Past days keep the goals they were lived with. */
export const setTargets = (part: Partial<Targets>): Action => (s, { today }) => {
  const targets = { ...s.targets, ...part };
  const day = s.days[today];
  return { ...s, targets, ...(part.steps === undefined ? {} : { stepsSince: weekStart(today) }), days: day ? { ...s.days, [today]: { ...day, targets } } : s.days };
};
/** On, the water goal follows the weight from now. Picking a number by hand turns it off. */
export const setWaterByWeight = (on: boolean): Action => (s, { today }) => followWeight({ ...s, settings: { ...s.settings, waterByWeight: on } }, today);
export const setProfile = (part: Partial<Profile>): Action => (s) => {
  const next = { ...s, profile: { ...s.profile, ...part } };
  return part.goalKg === undefined ? next : newGoal(next);
};
/** One test a day: saving the same date again corrects it, and an empty one takes it away. */
export const logBlood = (test: BloodTest): Action => (s) => {
  const { date, ranges: _, ...found } = test;
  const others = s.bloods.filter((b) => b.date !== date);
  return { ...s, bloods: Object.keys(found).length ? [...others, test].sort((a, b) => a.date.localeCompare(b.date)) : others };
};
export const setSettings = (part: Partial<Settings>): Action => (s) => ({ ...s, settings: { ...s.settings, ...part } });
export const toggleMedOn = (id: Id): Action => (s) => ({ ...s, meds: s.meds.map((m) => (m.id === id ? { ...m, remind: !m.remind } : m)) });
export const addMed = (med: Omit<Med, 'id'>): Action => (s) => ({ ...s, meds: [...s.meds, { ...med, id: newId() }] });
export const updateMed = (id: Id, part: Partial<Omit<Med, 'id'>>): Action => (s) => ({ ...s, meds: s.meds.map((m) => (m.id === id ? { ...m, ...part } : m)) });
export const removeMed = (id: Id): Action => (s) => ({ ...s, meds: s.meds.filter((m) => m.id !== id) });

/** First thing on a new day: clocks from earlier days stop, and the next workout is lined up. */
export const closeOldDays: Action = (s, { today, now }) => {
  // A run forgotten yesterday must not land in today.
  const live = s.live && s.live.on >= today ? s.live : null;
  let changed = live !== s.live;
  let { split } = s;
  const days = { ...s.days };
  for (const [date, d] of Object.entries(days)) {
    if (date >= today) continue;
    const running = Object.values(d.lifts).some((x) => x.clock.startedAt !== null || Object.values(x.cardio).some((c) => c.startedAt !== null));
    if (!running) continue;
    changed = true;
    const stop = (x: LiftSession): LiftSession => {
      // A clock left on overnight keeps at most three hours.
      const cap = (w: LiftSession['clock']) => (w.startedAt === null ? w : pause(w, Math.min(now, w.startedAt + 3 * 3_600_000)));
      return { ...x, clock: cap(x.clock), cardio: Object.fromEntries(Object.entries(x.cardio).map(([k, w]) => [k, cap(w)])) };
    };
    days[date] = { ...d, lifts: Object.fromEntries(Object.entries(d.lifts).map(([k, x]) => [k, stop(x)])) };
  }
  // The day of the week picks the workout. Another one picked by hand holds until the day is over.
  if (s.splitOn !== today) { split = splitFor(weekday(today)); changed = true; }
  return changed ? { ...s, days, split, splitOn: today, live } : s;
};

/** The pocket and the talent are picked once, when the story starts. After that only the look changes. */
export const setHero = (hero: Hero): Action => (s) => ({ ...s, story: { ...s.story, hero: { ...hero, ...(s.story.hero && { keepsake: s.story.hero.keepsake, good: s.story.hero.good }) } } });
/** `chance` comes from the screen: the dice are the only thing the rules cannot know. */
export const chooseInStory = (event: Id, choice: Id, chances: readonly [number, number]): Action => (s, { today }) => ({ ...s, story: playEvent(s.story, event, choice, chances, journeyOf(s, today).skills, heartsOn(s, today).hearts, today) });
/** A flame rolls the white die of the last failed roll again, or they take it as it is. */
export const answerRoll = (again: number | null): Action => (s, { today }) => {
  if (!savable(s.story, flamesAt(flameLog(s, today), today), today)) return s;
  return { ...s, story: again === null ? takeRoll(s.story) : rollAgain(s.story, again) };
};
/** Opening Summit takes the flag down until another event opens. */
export const noticeStory = (opened: number): Action => (s) => ({ ...s, story: { ...s.story, noticed: Math.max(s.story.noticed ?? 0, opened) } });
export const hurryStory = (): Action => (s) => ({ ...s, story: { ...s.story, early: true } });
export const setRace = (date: DateKey | null): Action => (s) => { const { raceOn: _, ...rest } = s; return date ? { ...rest, raceOn: date } : rest; };
/** For trying things out again: today as if nothing had been logged. */
export const clearToday: Action = (s, { today }) => { const { [today]: _, ...days } = s.days; return { ...s, days, live: null, splitOn: '' }; };
