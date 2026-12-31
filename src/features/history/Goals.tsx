import { num, say, t } from '@/i18n';
import { splitOf } from '@/domain/catalog/workouts';
import { duration } from '@/domain/dates';
import { doneSets, sessionsOf, sleepMinutes, totalsOf } from '@/domain/day';
import { GOALS, reachedOf, type Goal } from '@/domain/past';
import { useDay } from '@/state/day';
import { Icon, type IconName } from '@/ui/icons';
import { Card } from '@/ui/kit';

export const GOAL_ICON: Record<Goal, IconName> = { sleep: 'moon', kcal: 'bowl', protein: 'drumstick', training: 'bell', water: 'drop', steps: 'foot' };
export const GOAL_NAME = { sleep: 'Sleep', kcal: 'Calories', protein: 'Protein', training: 'Training', water: 'Water', steps: 'Steps' } as const satisfies Record<Goal, string>;

/** What each icon of the calendar stands for, with the number of that day and the goal it had. */
export const Goals = () => {
  const { day, past } = useDay();
  const reached = reachedOf(day, past);
  const { kcal, protein } = totalsOf(day);
  const goal = day.targets;
  const did = [...new Set([...sessionsOf(day).filter(([, x]) => doneSets(x) > 0).map(([id]) => say(splitOf(id).name)), ...day.cardio.map((c) => say(c.activity))])].join(', ');
  const rows: Record<Goal, [value: string | false | undefined, goal?: string]> = {
    sleep: [day.sleep && duration(sleepMinutes(day.sleep)), duration(goal.sleepMin)],
    kcal: [kcal > 0 && `${num(Math.round(kcal))} kcal`, `${num(goal.kcal)} kcal`],
    protein: [protein > 0 && `${num(Math.round(protein))} g`, `${num(goal.protein)} g`],
    training: [did],
    water: [day.waterMl > 0 && `${num(day.waterMl)} ml`, `${num(goal.waterMl)} ml`],
    steps: [day.steps !== undefined && num(day.steps), num(goal.steps)],
  };
  return (
    <Card className="span">
      <div className="between goals-head"><h2>{t('Goals reached')}</h2><span className="muted">{t('{n} of {m}', { n: reached.length, m: GOALS.length })}</span></div>
      <ul className="log goals">{GOALS.map((g) => {
        const [value, aim] = rows[g];
        return (
          <li key={g} data-goal={g} data-reached={reached.includes(g)}>
            <Icon name={GOAL_ICON[g]} size={22} />
            <div><b>{say(GOAL_NAME[g])}</b>{aim && <span className="sm muted">{t('goal {x}', { x: aim })}{g === 'kcal' && !past && `, ${t('counted once the day is over')}`}</span>}</div>
            <b className="value">{value || '–'}</b>
            <span className="tick" {...(reached.includes(g) && { role: 'img', 'aria-label': t('Goal reached') })}>{reached.includes(g) && <Icon name="check" size={18} weight={3.4} />}</span>
          </li>
        );
      })}</ul>
    </Card>
  );
};
