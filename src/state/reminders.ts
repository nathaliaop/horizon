import { useEffect } from 'react';
import { waterPace } from '@/domain/alarms';
import { clockOf, minutesOf } from '@/domain/dates';
import { daysOf, medsDue } from '@/domain/day';
import { num, say, t } from '@/i18n';
import { notify } from '@/ports/notify';
import { ringsClosed } from './ahead';
import { getSnapshot, refresh } from './store';

const sent = new Set<string>();
const once = async (key: string, title: string, body: string) => {
  if (sent.has(key)) return;
  sent.add(key);
  await notify(title, body);
};
/** Local reminders. They can only fire while the app is open or resting in the background. */
const look = () => {
  refresh();
  // With the login, the server sends them, with horizon open or closed.
  if (ringsClosed()) return;
  const { state, day, today } = getSnapshot();
  const now = minutesOf(clockOf(new Date()));
  const due = (clock: string) => now >= minutesOf(clock) && now < minutesOf(clock) + 30;
  if (state.settings.reminders) {
    for (const m of medsDue(state, today)) if (m.remind && due(m.time) && !day.meds.includes(m.id)) void once(`${today}${m.id}`, say(m.name), `${m.time}, ${daysOf(m, 'inline')}`);
  }
  const late = state.settings.hydrationNudge ? waterPace(day.targets.waterMl).find((p) => due(p.at) && day.waterMl < p.ml) : undefined;
  if (late) void once(`${today}water${late.at}`, t('Water'), t('{n} ml so far, {m} by now', { n: num(day.waterMl), m: num(late.ml) }));
};
export const useReminders = (): void => {
  useEffect(() => {
    look();
    const t = setInterval(look, 30_000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', look); };
  }, []);
};
