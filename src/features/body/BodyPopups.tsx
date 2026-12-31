import { loose, num, t } from '@/i18n';
import { keepView } from '@/domain/keep';
import { goalDate, goalProgress, MONTH_DAYS, plannedDate, trend, weeklyRate, weighIns } from '@/domain/body';
import { monthDay, monthYear } from '@/domain/dates';
import { go } from '@/state/router';
import { useHorizon } from '@/state/store';
import { Detail } from '@/ui/Detail';
import { signed } from './Change';
import { keepSaid } from './KeepCard';

export const GoalPopup = ({ onClose }: { onClose: () => void }) => {
  const { state, today } = useHorizon();
  const { startKg, goalKg, paceKg, keep } = state.profile;
  const held = keep && keepView(state, today);
  const points = trend(weighIns(state));
  const last = points.at(-1);
  const rate = weeklyRate(points);
  const eta = goalDate(points, goalKg, today);
  const planned = plannedDate(points, goalKg, paceKg, today);
  const kg = (n: number) => `${num(n, 1)} kg`;
  return (
    <Detail title={t('Goal weight')} tone="green" value={num(goalKg, 1)} unit="kg" progress={held ? 1 : goalProgress(points, startKg, goalKg)} onClose={onClose}
      note={held ? keepSaid(held) : !last ? t('Log your weight to see how far it is.') : last.kg <= goalKg ? t('Goal reached') : eta ? t('At this pace, around {date}.', { date: monthDay(eta) }) : t('The date shows up after a few weeks of weigh-ins.')}
      rows={[{ key: 'start', name: t('Where you started'), value: kg(startKg) }, ...(last ? [{ key: 'now', name: t('Last weigh-in'), sub: monthDay(last.date), value: kg(last.kg) }, { key: 'avg', name: t('7-day average'), value: kg(last.avg) }, ...(held ? [] : [{ key: 'left', name: t('To go'), value: kg(Math.max(0, last.kg - goalKg)) }])] : []), ...(held ? [{ key: 'range', name: t('Your range'), value: `${loose(held.low)}–${loose(held.high)} kg` }] : []), ...(planned && !held ? [{ key: 'plan', name: t('Your plan'), sub: t('Around {date}', { date: monthYear(planned) }), value: t('−{n} kg a month', { n: num(paceKg, 1) }) }] : []), ...(rate === null ? [] : [{ key: 'rate', name: t('Pace of the last 4 weeks'), value: t('{n} kg a month', { n: signed((rate / 7) * MONTH_DAYS) }) }])]}
      action={{ label: t('Change the goal'), onClick: () => go('settings') }} />
  );
};
