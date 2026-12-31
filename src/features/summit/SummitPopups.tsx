import { t } from '@/i18n';
import { monthDay } from '@/domain/dates';
import { flameLog, flamesAt, heartsOn, MAX_FLAMES, MAX_HEARTS, type FlameWhy } from '@/domain/game/readiness';
import { go } from '@/state/router';
import { useHorizon } from '@/state/store';
import { Detail } from '@/ui/Detail';

const WHY = { back: 'Back after a bad day', week: 'A week as good as the last', spent: 'Rolled a die again' } as const satisfies Record<FlameWhy, string>;
export type Side = 'vitality' | 'determination';
export const ReadinessPopup = ({ side, onClose }: { side: Side; onClose: () => void }) => {
  const { state, today } = useHorizon();
  const action = { label: t('Go to Today'), onClick: () => go('today') };
  if (side === 'vitality') {
    const h = heartsOn(state, today);
    return (
      <Detail title={t('Vitality')} tone="coral" value={String(h.hearts)} unit={`/ ${MAX_HEARTS}`} progress={h.hearts / MAX_HEARTS} onClose={onClose}
        note={t('One heart for each day of the last 7 that reached your step goal. A failed roll costs one for a week. More hearts, a bigger white die.')}
        rowsTitle={t('Where it came from')} rows={[{ key: 'steps', name: t('Days at the step goal'), value: t('{n} of {m}', { n: h.stepDays, m: h.days }) }, { key: 'failed', name: t('Failed rolls'), value: h.failed ? `−${h.failed}` : '0' }]} action={action} />
    );
  }
  const log = flameLog(state, today);
  const n = flamesAt(log, today);
  return (
    <Detail title={t('Determination')} tone="night" value={String(n)} unit={`/ ${MAX_FLAMES}`} progress={n / MAX_FLAMES} onClose={onClose}
      note={t('A flame comes when you get back up after a bad day, or make a week as good as the last. One a week at most. In an event, it rolls the white die again.')}
      rowsTitle={t('Where it came from')} rows={[...log].reverse().slice(0, 5).map((m, i) => ({ key: `${m.date}${m.why}${i}`, name: t(WHY[m.why]), sub: monthDay(m.date), value: m.why === 'spent' ? '−1' : '+1' }))} action={action} />
  );
};
