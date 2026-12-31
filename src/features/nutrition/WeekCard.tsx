import { num, t } from '@/i18n';
import { addDays, dayShort } from '@/domain/dates';
import { dayOf, totalsOf } from '@/domain/day';
import { useHorizon } from '@/state/store';
import { Bar, Card } from '@/ui/kit';

/** The calories of the seven days before today, like the micros. A day without food says so and stays out of the average. */
export const WeekCard = () => {
  const { state, today } = useHorizon();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 7)).map((date) => { const day = dayOf(state, date); return { date, kcal: Math.round(totalsOf(day).kcal), goal: day.targets.kcal }; });
  const eaten = days.filter((d) => d.kcal > 0);
  return (
    <Card title={t('Last 7 days')} side={eaten.length ? t('{n} kcal a day', { n: num(Math.round(eaten.reduce((n, d) => n + d.kcal, 0) / eaten.length)) }) : undefined}>
      <div className="week-kcal">{days.map((d) => <div key={d.date}><span>{dayShort(d.date)}</span><Bar value={d.kcal / d.goal} /><b>{d.kcal ? num(d.kcal) : '–'}</b></div>)}</div>
    </Card>
  );
};
