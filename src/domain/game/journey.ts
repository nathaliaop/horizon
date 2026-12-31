import { say, t } from '../../i18n';
import { factsOf, dayOf, type DayFacts } from '../day';
import { addDays, daysBetween, weekStart, type DateKey } from '../dates';
import type { HorizonState, SkillId } from '../types';
import { deedsOf, isCampDay, type Deed } from './deeds';
import { LANDMARKS } from './landmarks';
import { BUFF, FLAMES_BUFF, flameLog, flamesAt, HEARTS_BUFF, heartsOn } from './readiness';
import { addPoints, addStep, dieOf, freshSkills, rankOf, skillOf, stepWorth, type SkillMap } from './skills';
import { choiceOf, critical, eventOf, won } from './story';
import { DAYS_PER_MAP, REGIONS, STAMPS_TO_OPEN, targetOf, type RegionDef, type StopDef } from './trail';

export type MomentKind = 'stamp' | 'region' | 'die' | 'landmark';
export interface Moment {
  id: string;
  kind: MomentKind;
  date: DateKey;
  title: string;
  skill?: SkillId;
  /** Region it belongs to. */
  ref?: string;
}
/** `paid` and `gain` are skill points in tenths. */
export interface PaidDeed extends Deed { paid: number }
export interface DayClimb { date: DateKey; gain: number; deeds: PaidDeed[]; moments: Moment[]; campDay: boolean; facts: DayFacts }

export interface StopState { def: StopDef; name: string; ask: string; target: number; done: number; stampedOn: DateKey | null; today: number }
export interface RegionState { key: string; def: RegionDef; lap: number; openedOn: DateKey | null; /** The first day it may open. */ opensOn: DateKey; stops: StopState[]; stamps: number }

export interface Journey {
  today: DateKey;
  /** Skill points ever earned, in tenths. */
  skill: number;
  /** Metres. It comes from the skills and from nothing else. */
  altitude: number;
  climb: DayClimb;
  days: Record<DateKey, DayClimb>;
  skills: SkillMap;
  regions: RegionState[];
  moments: Moment[];
  activeDays: number;
}

interface LiveStop { def: StopDef; target: number; total: number; best: number; week: DateKey; weekSum: number; today: number; stampedOn: DateKey | null }
interface LiveRegion { key: string; def: RegionDef; lap: number; openedOn: DateKey | null; stops: LiveStop[] }

/** Metres one skill point is worth. */
const METRES_A_POINT = 3;
export const heightOf = (tenths: number): number => Math.round((tenths * METRES_A_POINT) / 10);

const makeRegion = (index: number, openedOn: DateKey | null): LiveRegion => {
  const def = REGIONS[index % REGIONS.length] ?? REGIONS[0];
  const lap = Math.floor(index / REGIONS.length);
  return { key: `${def.id}-${lap}`, def, lap, openedOn, stops: def.stops.map((d) => (
    { def: d, target: targetOf(d, lap), total: 0, best: 0, week: '', weekSum: 0, today: 0, stampedOn: null })) };
};
const progressOf = (s: LiveStop) => Math.min(s.target, s.def.span === 'week' ? s.best : s.total);

/**
 * Replays every logged day in order and returns where they stand.
 * Pure, so an undone tap always takes back exactly what it gave, and nothing can be counted twice.
 */
export const journeyOf = (s: HorizonState, today: DateKey, now = 0): Journey => {
  let earned = 0;
  let skills = freshSkills();
  const days: Record<DateKey, DayClimb> = {};
  const moments: Moment[] = [];
  const regions: LiveRegion[] = [makeRegion(0, s.startedOn)];
  let activeDays = 0;

  const flames = flameLog(s, today);
  // An event may be played on a day with nothing logged.
  const dates = [...new Set([...Object.keys(s.days), ...s.story.picks.map((p) => p.on)])].filter((d) => d < today).sort();
  for (const date of [...dates, today]) {
    const over = date < today;
    const day = dayOf(s, date);
    const facts = factsOf(day, over, now, s.meds.length);
    const campDay = isCampDay(day);
    const found: Moment[] = [];
    let gain = 0;
    /** The only way up: every skill point earned is a stretch of the climb. */
    const climb = (points: number) => {
      const from = heightOf(earned);
      earned += points;
      gain += points;
      for (const l of LANDMARKS) {
        if (l.metres > from && l.metres <= heightOf(earned)) found.push({ id: `landmark-${l.metres}`, kind: 'landmark', date, title: t('Higher than {place}', { place: say(l.name) }) });
      }
    };
    const grow = (id: SkillId, step: (p: SkillMap[SkillId]) => SkillMap[SkillId]) => {
      const before = skills[id];
      const after = step(before);
      skills = { ...skills, [id]: after };
      for (let r = rankOf(before) + 1; r <= rankOf(after); r++) {
        found.push({ id: `die-${id}-${r}`, kind: 'die', date, title: t('{skill} is now {die}', { skill: say(skillOf(id).name), die: dieOf(after) }), skill: id });
      }
    };

    // The hearts they woke up with lift what trains the body today, and the flames everything else. A roll never changes them for its own day.
    const strong = heartsOn(s, date, true).hearts >= HEARTS_BUFF;
    const clear = flamesAt(flames, date, true) >= FLAMES_BUFF;
    const buffOf = (id: SkillId) => ((skillOf(id).pillar === 'Body' ? strong : clear) ? BUFF : 0);
    const deeds = deedsOf(s, date, over, now, facts).map((d): PaidDeed => ({ ...d, paid: Math.round(d.points * 10 * (1 + buffOf(d.skill))) }));
    for (const d of deeds) {
      climb(d.paid);
      grow(d.skill, (p) => addPoints(p, d.paid));
    }
    // A roll that works builds the skill it used: half a step, or a whole one when critical. A failed one takes nothing away.
    for (const p of s.story.picks.filter((x) => x.on === date && x.roll && won(x))) {
      const skill = choiceOf(p)?.skill;
      if (!skill) continue;
      const paid = Math.round(stepWorth(skills[skill]) / (p.roll && critical(p.roll) ? 1 : 2));
      deeds.push({ id: `event-${p.event}`, label: say(eventOf(p.event)?.title ?? ''), skill, points: paid / 10, paid });
      climb(paid);
      grow(skill, (x) => addPoints(x, paid));
    }

    // Trail: every open region moves at once.
    const week = weekStart(date);
    for (const region of regions.filter((r) => r.openedOn !== null)) {
      for (const stop of region.stops) {
        stop.today = 0;
        if (stop.stampedOn) continue;
        const add = stop.def.count(facts);
        stop.today = add;
        stop.total += add;
        stop.weekSum = (stop.week === week ? stop.weekSum : 0) + add;
        stop.week = week;
        stop.best = Math.max(stop.best, stop.weekSum);
        if (progressOf(stop) < stop.target) continue;
        stop.stampedOn = date;
        found.push({ id: `stamp-${region.key}-${stop.def.id}`, kind: 'stamp', date, title: t('{place}, stamped', { place: say(stop.def.place) }), ref: region.key, ...(stop.def.skills[0] ? { skill: stop.def.skills[0] } : {}) });
        for (const id of stop.def.skills) {
          climb(stepWorth(skills[id]));
          grow(id, addStep);
        }
      }
    }
    const front = regions.at(-1);
    if (front && front.stops.filter((x) => x.stampedOn).length >= STAMPS_TO_OPEN && daysBetween(front.openedOn ?? date, date) >= DAYS_PER_MAP) {
      const next = makeRegion(regions.length, date);
      regions.push(next);
      found.push({ id: `region-${next.key}`, kind: 'region', date, title: t('The road to {place} is open', { place: say(next.def.name, 'road') }), ref: next.key });
    }

    if (facts.active) activeDays += 1;
    moments.push(...found);
    days[date] = { date, gain, deeds, moments: found, campDay, facts };
  }

  // Show one closed region ahead, so there is always something on the horizon.
  const opensOn = addDays(regions.at(-1)?.openedOn ?? s.startedOn, DAYS_PER_MAP);
  const shown = [...regions, makeRegion(regions.length, null)];
  return {
    today, skill: earned, altitude: heightOf(earned), skills, days, moments,
    climb: days[today] as DayClimb,
    activeDays,
    regions: shown.map((r) => ({
      key: r.key, def: r.def, lap: r.lap, openedOn: r.openedOn, opensOn: r.openedOn ?? opensOn,
      stamps: r.stops.filter((x) => x.stampedOn).length,
      stops: r.stops.map((x) => ({ def: x.def, name: x.def.title(x.target), ask: x.def.ask(x.target), target: x.target, done: progressOf(x), stampedOn: x.stampedOn, today: x.today })),
    })),
  };
};

/** What happened between two readings of the journey. Drives every reward on screen. */
export interface Reward { gain: number; moments: Moment[]; stop: StopState | null }
export const rewardBetween = (before: Journey, after: Journey): Reward => {
  const seen = new Set(before.moments.map((m) => m.id));
  const was = new Map(before.regions.flatMap((r) => r.stops.map((x) => [`${r.key}/${x.def.id}`, x.done] as const)));
  const moved = after.regions.flatMap((r) => r.stops.filter((x) => x.done > (was.get(`${r.key}/${x.def.id}`) ?? 0)))
    .sort((a, b) => b.done / b.target - a.done / a.target);
  return { gain: after.skill - before.skill, moments: after.moments.filter((m) => !seen.has(m.id)), stop: moved[0] ?? null };
};
