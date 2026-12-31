import { num, say, t } from '../i18n';
import { addDays, fromKey, minutesOf, type DateKey } from './dates';
import { dayOf, daysOf, medsDue } from './day';
import type { HorizonState, Id } from './types';

/** `med` and `ml` say what makes it pointless: that med taken, or that much water drunk. */
export interface Alarm { at: number; date: DateKey; title: string; body: string; med?: Id; ml?: number }
/** How much of the water goal should be in by when. Most of it early, so the evening stays quiet. */
const PACE: readonly (readonly [string, number])[] = [['10:00', 0.2], ['12:00', 0.35], ['14:00', 0.5], ['16:00', 0.7], ['18:00', 0.85], ['20:00', 1]];
export const waterPace = (goal: number): { at: string; ml: number }[] =>
  PACE.map(([at, share]) => ({ at, ml: share === 1 ? goal : Math.round((goal * share) / 250) * 250 }));
/** A month, so a trip or an illness without opening horizon loses no reminder. Later than that they stop, until it is opened again. */
export const DAYS_AHEAD = 30;
const moment = (date: DateKey, clock: string): number => {
  const d = fromKey(date);
  d.setHours(0, minutesOf(clock), 0, 0);
  return d.getTime();
};
/** Every reminder of the coming days that still makes sense, from what is logged right now. */
export const alarmsFor = (s: HorizonState, today: DateKey, now: number): Alarm[] =>
  Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i)).flatMap((date) => {
    const day = dayOf(s, date);
    const meds = s.settings.reminders ? medsDue(s, date).filter((m) => m.remind && !day.meds.includes(m.id))
      .map((m) => ({ at: moment(date, m.time), date, med: m.id, title: say(m.name), body: `${m.time}, ${daysOf(m, 'inline')}` })) : [];
    const water = s.settings.hydrationNudge ? waterPace(day.targets.waterMl).filter((p) => day.waterMl < p.ml)
      .map((p) => ({ at: moment(date, p.at), date, ml: p.ml, title: t('Water'), body: t('The goal by now is {m} ml', { m: num(p.ml) }) })) : [];
    return [...meds, ...water];
  }).filter((a) => a.at > now).sort((a, b) => a.at - b.at);
