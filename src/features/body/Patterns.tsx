import { t } from '@/i18n';
import { duration } from '@/domain/dates';
import { patternsOf, type Pattern } from '@/domain/patterns';
import { useHorizon } from '@/state/store';
import { Card } from '@/ui/kit';

const words = ({ id, gap }: Pattern): string => {
  const x = duration(Math.abs(gap));
  if (id === 'caffeine') return gap < 0 ? t('You slept {x} less after a late can.', { x }) : t('You slept {x} more after a late can.', { x });
  if (id === 'training') return gap < 0 ? t('You slept {x} less after training.', { x }) : t('You slept {x} more after training.', { x });
  return gap < 0 ? t('You felt sleepy more often on days with enough water.') : t('You felt sleepy less often on days with enough water.');
};
/** The two averages behind the sentence. */
const proof = ({ id, mine, rest, days, others }: Pattern): string => (id === 'water'
  ? t('Sleepy on {a}% of those {n} days, and on {b}% of the other {m}.', { a: 100 - mine, n: days, b: 100 - rest, m: others })
  : t('{a} on average on those {n} nights, {b} on the other {m}.', { a: duration(mine), n: days, b: duration(rest), m: others }));

/** What went together in the last three months, one sentence each. No card while nothing is clear. */
export const Patterns = () => {
  const { state, today } = useHorizon();
  const patterns = patternsOf(state, today);
  if (!patterns.length) return null;
  return (
    <Card title={t('Patterns')} side={t('Last 3 months')} className="patterns">
      {patterns.map((p) => (
        <div key={p.id} className="line"><span className="grow"><b className="name">{words(p)}</b><span className="sm muted">{proof(p)}</span></span></div>))}
    </Card>
  );
};
