import { t } from '@/i18n';
import { shiftOf } from '@/domain/body';
import { dateSeen, type DateKey } from '@/domain/dates';
import { signed } from './Change';

type Weighed = Parameters<typeof shiftOf>[0];
/** What two assessments of the same method say together, in one line. It tells, it does not judge. */
export const BodyShiftNote = ({ now, before, today }: { now: Weighed; before: Weighed; today: DateKey }) => {
  const { since, fat, other, part, fatShare } = shiftOf(now, before);
  const name = part === 'muscle' ? t('muscle') : t('lean mass');
  const first = fat ? t('{x} kg of fat', { x: signed(fat) }) : t('Fat about the same');
  const second = other ? t('{x} kg of {part}', { x: signed(other), part: name }) : t('{part} about the same', { part: name });
  return <div className="body-shift"><b>{t('{x} since {date}', { x: `${first}, ${second}`, date: dateSeen(since, today) })}</b>{fatShare !== null && <span className="sm muted">{t('{n}% of the loss was fat.', { n: fatShare })}</span>}</div>;
};
