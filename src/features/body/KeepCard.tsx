import { loose, num, t } from '@/i18n';
import { eatMore, KEEP_STEP, keepAsk, keepView, loseAgain, startKeep, type KeepView } from '@/domain/keep';
import { monthDay } from '@/domain/dates';
import { run, useHorizon } from '@/state/store';
import { Btn, Card } from '@/ui/kit';

export const keepSaid = ({ says, next }: KeepView): string => {
  switch (says) {
    case 'few': return t('Weigh in once or twice a week, to see where it goes.');
    case 'wait': return t('Same calories until {date}, to see what your weight does.', { date: next ? monthDay(next) : '' });
    case 'losing': return t('Still going down, so you can eat a little more.');
    case 'below': return t('Under your range, so you can eat a little more.');
    case 'steady': return t('Holding. To check, log your food one week a month.');
    case 'rising': return t('Going up a little. Stay at these calories for now.');
    case 'above': return t('Over your range. Log your food for two weeks, or go back to losing. If your fat did not go up, it can be muscle.');
  }
};
/** Once the goal is reached: where the weight is in its range, and the one thing that can be done about it. */
export const KeepCard = () => {
  const { state, today } = useHorizon();
  const { keep, goalKg } = state.profile;
  const ask = keepAsk(state, today);
  if (!keep) return ask && (
    <Card title={t('You reached {n} kg', { n: loose(goalKg) })}>
      <p style={{ marginBottom: 14 }}>{t('Next, keep it. Calories go up a little at a time, only when you tap.')}</p>
      <Btn big onClick={() => run(startKeep)}>{t('Keep my weight')}</Btn>
    </Card>
  );
  const view = keepView(state, today);
  const at = view.avg === null ? null : Math.min(1, Math.max(0, (view.avg - view.low) / (view.high - view.low)));
  return (
    <Card title={t('Your range')} side={`${num(state.targets.kcal)} kcal`}>
      {at !== null && <div className="hold"><span aria-hidden="true"><i style={{ left: `${at * 100}%` }} /></span>
        <div className="between sm"><span>{loose(view.low)} kg</span><b>{t('{n} kg on average', { n: num(view.avg!, 1) })}</b><span>{loose(view.high)} kg</span></div></div>}
      <p>{keepSaid(view)}</p>
      {ask === 'more' && <Btn big style={{ marginTop: 14 }} onClick={() => run(eatMore)}>{t('Eat {n} kcal more a day', { n: KEEP_STEP })}</Btn>}
      {ask === 'less' && <Btn big style={{ marginTop: 14 }} onClick={() => run(loseAgain)}>{t('Back to {n} kcal', { n: num(Math.min(keep.kcal, state.targets.kcal)) })}</Btn>}
    </Card>
  );
};
