import { num, say, t } from '@/i18n';
import { useState } from 'react';
import { addDays, dayShort, duration, fromKey, MONDAY, monthDayLong, monthLong, type DateKey } from '@/domain/dates';
import { MAX_CAFFEINE_MG } from '@/domain/day';
import { amountMet, amountOf, AMOUNTS, firstDay, GOALS, levelOf, monthAmounts, monthBy, monthDays, monthGap, monthStart, monthSums, reachedOf, type Amount } from '@/domain/past';
import { useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Card, Num } from '@/ui/kit';
import { Menu } from '@/ui/Menu';
import { GOAL_ICON, GOAL_NAME } from './Goals';
import { IconsPopup } from './IconsPopup';

const Sum = ({ value, label }: { value: string; label: string }) => <span><Num size={24}>{value}</Num><span className="sm muted">{label}</span></span>;
const litres = (ml: number) => `${num(ml / 1000, ml % 1000 && ml % 100 ? 2 : 1)} L`;
/** With its unit where there is room, and as short as it gets on a tile. */
const WHOLE: Record<Amount, (n: number) => string> = { Water: litres, Steps: (n) => num(Math.round(n)), Caffeine: (n) => `${num(Math.round(n))} mg`, Sugar: (n) => `${num(Math.round(n))} g` };
const SHORT: Record<Amount, (n: number) => string> = { ...WHOLE, Water: (n) => `${num(n / 1000, 1)} L`, Steps: (n) => (n < 1000 ? String(n) : `${num(n / 1000, n < 9950 ? 1 : 0)}k`), Caffeine: String };

const AmountSums = ({ what, at }: { what: Amount; at: DateKey }) => {
  const { state, today } = useHorizon();
  const { average, met } = monthAmounts(state, at, today, what);
  const { waterMl, steps, sugar } = state.targets;
  const [goal, days, most] = { Water: [waterMl, t('goal days'), t('goal|sum')], Steps: [steps, t('goal days'), t('goal|sum')], Sugar: [sugar, t('goal days'), t('at most')], Caffeine: [MAX_CAFFEINE_MG, t('days without'), t('at most')] }[what] as [number, string, string];
  return <div className="cols3 month-sums"><Sum value={average === null ? '–' : WHOLE[what](what === 'Water' ? Math.round(average / 100) * 100 : average)} label={t('a day')} /><Sum value={String(met)} label={days} /><Sum value={WHOLE[what](goal)} label={most} /></div>;
};
const GoalSums = ({ at }: { at: DateKey }) => {
  const sums = monthSums(useHorizon().state, at);
  return <div className="cols3 month-sums"><Sum value={String(sums.days)} label={t('days logged')} /><Sum value={String(sums.workouts)} label={t('workouts')} /><Sum value={sums.sleepMin === null ? '–' : duration(sums.sleepMin)} label={t('a night')} /></div>;
};

/** One tile a day. An icon is a goal reached, always in the same place, or the menu swaps them for how much there was of one thing. */
export const Month = ({ at, picked, onMove, onPick }: { at: DateKey; picked: DateKey; onMove: (month: DateKey) => void; onPick: (day: DateKey) => void }) => {
  const { state, today } = useHorizon();
  const [what, setWhat] = useState<Amount | 'goals'>('goals');
  const [asking, setAsking] = useState(false);
  const first = firstDay(state);
  return (
    <Card className="span">
      <div className="row month-head">
        <Btn square aria-label={t('Month before')} disabled={monthStart(at) <= monthStart(first)} onClick={() => onMove(monthBy(at, -1))}><Icon name="left" /></Btn>
        <h2 className="grow center">{monthLong(at)}</h2>
        <Btn square aria-label={t('Month after')} disabled={monthStart(at) >= monthStart(today)} onClick={() => onMove(monthBy(at, 1))}><Icon name="right" /></Btn>
      </div>
      <div className="row month-what"><Menu label={t('Show')} options={[{ value: 'goals', label: t('Goals reached') }, ...AMOUNTS.map((x) => ({ value: x, label: say(x) }))]} value={what} onPick={setWhat} />
        {what === 'goals' && <Btn square aria-label={t('What the icons mean')} onClick={() => setAsking(true)}><Icon name="info" /></Btn>}</div>
      {asking && <IconsPopup onClose={() => setAsking(false)} />}
      <div className="month">
        {Array.from({ length: 7 }, (_, i) => <span key={i} className="sm muted" aria-hidden="true">{dayShort(addDays(MONDAY, i))}</span>)}
        {monthDays(at).map((date, i) => {
          const day = state.days[date];
          const over = date < today;
          const reached = day ? reachedOf(day, over) : [];
          const climbed = state.story.picks.some((p) => p.on === date);
          const measured = !!day?.assessments.length || state.bloods.some((b) => b.date === date);
          const much = what === 'goals' ? null : amountOf(day, what);
          const level = what === 'goals' ? levelOf(day, over) : much === null || !day ? 0 : amountMet(day, what, over) ? 3 : 1;
          const said = [monthDayLong(date), ...(what === 'goals' ? [...reached.map((g) => say(GOAL_NAME[g])), climbed && t('Climb event'), measured && t('Assessment or blood test')] : [much !== null && WHOLE[what](much)])].filter(Boolean).join(', ');
          return (
            <button key={date} type="button" data-level={level} aria-label={said} aria-pressed={date === picked} aria-current={date === today ? 'date' : undefined} disabled={date > today || date < first}
              style={i ? undefined : { gridColumnStart: monthGap(at) + 1 }} onClick={() => onPick(date)}>
              <span className="top"><b>{fromKey(date).getDate()}</b>{what === 'goals' && (climbed || measured) && <i data-two={climbed && measured}>{climbed && <Icon name="flag" size={11} weight={2.6} />}{measured && <Icon name="scale" size={11} weight={2.6} />}</i>}</span>
              {what === 'goals' ? <span className="reached">{GOALS.map((g) => <i key={g}>{reached.includes(g) && <Icon name={GOAL_ICON[g]} size={12} weight={2.6} />}</i>)}</span>
                : <span className="much">{much !== null && SHORT[what](much)}</span>}
            </button>
          );
        })}
      </div>
      {what === 'goals' ? <GoalSums at={at} /> : <AmountSums what={what} at={at} />}
    </Card>
  );
};
