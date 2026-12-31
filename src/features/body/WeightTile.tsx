import { loose, num, t } from '@/i18n';
import { useState } from 'react';
import { goalDate, goalProgress, trend, weighIns } from '@/domain/body';
import { monthDay } from '@/domain/dates';
import { KEEP_BAND } from '@/domain/keep';
import { go } from '@/state/router';
import { useHorizon } from '@/state/store';
import { Num, TileCover } from '@/ui/kit';
import { WeightPopup } from '@/widgets/day/WeightPopup';
import { GoalPopup } from './BodyPopups';
import { Slope } from './Slope';

/** The last weight, and how far up the slope to the goal it is. */
export const WeightTile = () => {
  const { state, today } = useHorizon();
  const [popup, setPopup] = useState<'weight' | 'goal' | null>(null);
  const points = trend(weighIns(state));
  const last = points.at(-1);
  const { startKg, keep, goalKg: goal } = state.profile;
  const eta = goalDate(points, goal, today);
  const there = goal > 0 && !!last && (startKg >= goal ? last.kg <= goal : last.kg >= goal);
  const share = there || keep ? 1 : goalProgress(points, startKg, goal);
  return (
    <>
      <div className="tile t-blue weight">
        <Slope share={last ? share : 0} />
        <TileCover label={last ? `${t('Log weight')}: ${num(last.kg, 1)} kg` : t('Log weight')} onClick={() => setPopup('weight')} />
        <div className="in">
          <span className="lab">{t('Weight')}</span><span className="nowrap">{last ? <><Num size={76}>{num(last.kg, 1)}</Num> <b>kg</b></> : <Num size={40}>{t('Not yet')}</Num>}</span><span className="sm">{last?.date === today ? monthDay(last.date) : last ? `${monthDay(last.date)} · ${t('Tap to log')}` : t('Tap to log')}</span>
          <button type="button" className="to-goal" onClick={() => (goal ? setPopup('goal') : go('settings'))}>
            <span className="between"><b>{!goal ? t('Set a goal') : keep ? t('Keeping {n} kg', { n: loose(goal) }) : !last ? t('Goal') : there ? t('Goal reached') : t('{n} kg to go', { n: num(Math.abs(last.kg - goal), 1) })}</b><span>{!goal ? '' : <>{keep ? `${loose(goal - KEEP_BAND)}–${loose(goal + KEEP_BAND)}` : num(goal, 1)} kg{eta && !there && !keep && ` · ${t('est. {date}', { date: monthDay(eta) })}`}</>}</span></span>
          </button>
        </div>
      </div>
      {popup === 'goal' && <GoalPopup onClose={() => setPopup(null)} />}
      {popup === 'weight' && <WeightPopup onClose={() => setPopup(null)} />}
    </>
  );
};
