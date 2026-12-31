import { num, t } from '@/i18n';
import { shiftOf } from '@/domain/body';
import { dateSeen, type DateKey } from '@/domain/dates';

type Weighed = Parameters<typeof shiftOf>[0];
/** What two assessments of the same method say together, in words. It tells, it does not judge. */
export const BodyShiftNote = ({ now, before, today }: { now: Weighed; before: Weighed; today: DateKey }) => {
  const { since, fat, other, part, fatShare } = shiftOf(now, before);
  const kg = (n: number) => num(Math.abs(n), 1);
  const name = part === 'muscle' ? t('muscle') : t('lean mass');
  const first = fat < 0 ? t('You lost {x} kg of fat.', { x: kg(fat) }) : fat > 0 ? t('You gained {x} kg of fat.', { x: kg(fat) }) : t('Fat stayed about the same.');
  const second = other < 0 ? t('You lost {x} kg of {part}.', { x: kg(other), part: name }) : other > 0 ? t('You gained {x} kg of {part}.', { x: kg(other), part: name })
    : part === 'muscle' ? t('Muscle stayed about the same.') : t('Lean mass stayed about the same.');
  return <div className="body-shift"><b>{first} {second}{fatShare !== null && ` ${t('{n}% of the loss was fat.', { n: fatShare })}`}</b><span className="sm muted">{t('Since {date}. Under half a kilo counts as the same.', { date: dateSeen(since, today) })}</span></div>;
};
