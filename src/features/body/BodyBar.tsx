import { num, t } from '@/i18n';
import type { ReactNode } from 'react';

/** The whole body as one bar: fat, then lean. When the muscle is known, lean splits in muscle and the rest. */
export const BodyBar = ({ fatPct, weightKg, muscleKg, slim, children }: { fatPct: number; weightKg: number; muscleKg?: number | null | undefined; slim?: boolean; children?: ReactNode }) => {
  const lean = 100 - fatPct;
  const share = muscleKg ? (muscleKg / weightKg) * 100 : 0;
  // A scale that calls all of the lean mass muscle leaves nothing to split.
  const split = share > 0 && share < lean;
  const parts = split ? [[fatPct, 'fat', t('Fat')], [share, 'lean', t('Muscle')], [lean - share, 'rest', t('Rest|body')]] as const : [[fatPct, 'fat', t('Fat')], [lean, 'lean', t('Lean')]] as const;
  return (
    <div className={slim ? 'body-bar slim' : 'body-bar'}>
      {parts.map(([pct, tone, name]) => <span key={tone} style={{ width: `${pct}%`, background: `var(--${tone})` }}>{!slim && <b><i>{name}</i>{num(pct, 1)}%</b>}</span>)}
      {children}
    </div>
  );
};
