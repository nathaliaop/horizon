import { loose, num, say, t } from '@/i18n';
import type { ReactNode } from 'react';
import { bloodRows } from '@/domain/blood';
import { MOBILITY, splitOf, STRETCHES } from '@/domain/catalog/workouts';
import { byTime, CAN_MG, doneSets, sessionsOf, setsOf } from '@/domain/day';
import { eventOf } from '@/domain/game/story';
import { sumMacros } from '@/domain/nutrition';
import { logged } from '@/domain/past';
import { MEALS, type CareId, type LiftSession, type SetLog } from '@/domain/types';
import { useDay } from '@/state/day';
import { Icon, type IconName } from '@/ui/icons';
import { Card } from '@/ui/kit';
import { Plates } from '@/widgets/food/Plates';
import { Goals } from './Goals';
import { cardioSaid } from './Training';

const CARE_NAME: Record<CareId, string> = { morning: 'Morning skincare', evening: 'Evening skincare', meditation: 'Meditation' };
/** One thing that was done, with its parts below. */
const Row = ({ icon, name, value, items = [], children }: { icon: IconName; name: string; value?: string; items?: readonly (readonly [string, string?])[]; children?: ReactNode }) => (
  <li>
    <Icon name={icon} size={20} />
    <div>
      <div className="between"><b>{name}</b>{value && <b className="nowrap">{value}</b>}</div>
      {children}
      {items.map(([what, much], i) => <div key={i} className="between sm"><span>{what}</span>{much && <span className="nowrap">{much}</span>}</div>)}
    </div>
  </li>
);
/** "30 kg × 12, 12, 10", with a new weight only where it changed. */
const setsSaid = (sets: readonly SetLog[]): string => sets.filter((x) => x.done)
  .map((x, i, all) => (i && all[i - 1]?.kg === x.kg ? String(x.reps) : `${x.kg ? `${loose(x.kg)} kg ` : ''}× ${x.reps}`)).join(', ');
const afterMinutes = (x: LiftSession) => Math.floor(Object.values(x.cardio).reduce((ms, w) => ms + w.bankedMs, 0) / 60_000);

/** A whole blood test is on the Body page. Here only its first results. */
const SHOWN = 5;

/** The goals of that day, and under them what was written down, to read. Only what is there gets a line. */
export const Log = () => {
  const { state, on, day } = useDay();
  const blood = state.bloods.find((b) => b.date === on);
  const tested = blood ? bloodRows([blood]) : [];
  const meds = byTime(state.meds.filter((m) => day.meds.includes(m.id)));
  const moves = [...MOBILITY, ...STRETCHES].filter((m) => day.mobility.includes(m.id));
  const care = [...day.care.map((id) => say(CARE_NAME[id])), ...moves.map((m) => say(m.name))];
  const { mood, stress, energy } = day.checkIn;
  const felt = [mood && [t('Mood'), say(mood, 'mood')], stress && [t('Stress'), say(stress, 'stress')], energy && [t('Energy'), say(energy, 'energy')]].filter((x): x is [string, string] => !!x);
  const rows = [
    day.sleep && <Row key="sleep" icon="moon" name={t('Sleep')} items={[[`${day.sleep.bed} – ${day.sleep.wake}`, say(day.sleep.quality, 'sleep')]]} />,
    ...MEALS.map((meal) => {
      const foods = day.meals[meal] ?? [];
      if (!foods.length && !day.plates?.some((p) => p.meal === meal)) return null;
      const { kcal } = sumMacros(foods);
      return <Row key={meal} icon="bowl" name={say(meal)} {...(foods.length && { value: `${num(Math.round(kcal))} kcal` })} items={foods.map((f) => [say(f.name), `${Math.round(f.grams)} g`])}><Plates meal={meal} /></Row>;
    }),
    ...sessionsOf(day).filter(([, x]) => doneSets(x) > 0).map(([id, x]) => {
      const minutes = afterMinutes(x);
      const lifts = splitOf(id).exercises.flatMap((e) => { const said = setsSaid(x.sets[e.id] ?? []); return said ? [[say(e.name), said] as const] : []; });
      return <Row key={id} icon="bell" name={say(splitOf(id).name)} value={t('{n} of {m} sets', { n: doneSets(x), m: setsOf(x).length })} items={[...lifts, ...(minutes ? [[t('Cardio'), `${minutes} min`] as const] : [])]} />;
    }),
    ...day.cardio.map((c) => <Row key={c.id} icon="heart" name={say(c.title)} value={`${c.minutes} min`} items={[[cardioSaid({ ...c, minutes: 0 })]]} />),
    day.cans.length > 0 && <Row key="cans" icon="can" name={t('Caffeine')} value={`${day.cans.length * CAN_MG} mg`} items={[[[...day.cans].sort().join(', ')]]} />,
    meds.length > 0 && <Row key="meds" icon="pill" name={t('Meds and supplements')} items={[[meds.map((m) => say(m.name)).join(', ')]]} />,
    care.length > 0 && <Row key="care" icon="lotus" name={t('Well-being')} items={[[care.join(', ')]]} />,
    (felt.length > 0 || day.notes.length > 0) && <Row key="felt" icon="talk" name={t('Check-in')} items={[...felt, ...(day.notes.length ? [[day.notes.map((n) => say(n)).join(', ')] as const] : [])]} />,
    day.weightKg !== undefined && <Row key="weight" icon="scale" name={t('Weight')} value={`${num(day.weightKg, 1)} kg`} />,
    ...day.assessments.map((a) => <Row key={a.method} icon="scale" name={say(a.method)} value={t('{n}% fat', { n: num(a.fatPct, 1) })} items={[[`${num(a.weightKg, 1)} kg`], ...(a.muscleKg ? [[t('Muscle'), `${num(a.muscleKg, 1)} kg`] as const] : [])]} />),
    blood && <Row key="blood" icon="scale" name={t('Blood test')} {...(tested.length > SHOWN && { value: t('{n} results', { n: tested.length }) })} items={tested.slice(0, SHOWN).map((r) => [say(r.name), `${num(r.now, r.now % 1 ? r.digits : 0)} ${r.unit}`])} />,
    ...state.story.picks.filter((p) => p.on === on).map((p) => { const e = eventOf(p.event); return e && <Row key={p.event} icon="flag" name={t('Climb event')} items={[[say(e.title)]]} />; }),
  ].filter(Boolean);
  const any = logged(day);
  return <>
    {any && <Goals />}
    {rows.length > 0 && <Card className="span"><ul className="log">{rows}</ul></Card>}
    {!any && !rows.length && <Card className="span"><p className="muted">{t('Nothing logged yet')}</p></Card>}
  </>;
};
