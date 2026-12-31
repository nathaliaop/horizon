import { t } from '@/i18n';
import { useState } from 'react';
import { fixClock } from '@/domain/actions';
import type { LiftSession, SplitId } from '@/domain/types';
import { run } from '@/state/store';
import { Btn, Card, Popup } from '@/ui/kit';
import { Cell } from './Cell';

/** For a clock that was forgotten: type the minutes, or go back to the last set. */
export const SessionTimePopup = ({ split, session, seconds, onClose }: { split: SplitId; session: LiftSession; seconds: number; onClose: () => void }) => {
  const [minutes, setMinutes] = useState(Math.round(seconds / 60));
  const last = Math.round((session.lastSetMs ?? 0) / 60_000);
  const step = (n: number) => setMinutes((m) => Math.min(600, Math.max(0, m + n)));
  return (
    <Popup title={t('Session time')} label={t('Session time')} onClose={onClose}>
      <Card tone="yellow"><div className="row" style={{ justifyContent: 'center', gap: 10 }}>
        <Btn square aria-label={t('Less {x}', { x: t('Time').toLowerCase() })} onClick={() => step(-1)}>−</Btn><Cell value={minutes} max={600} label={t('Minutes')} onSet={(n) => setMinutes(Math.round(n))} /><b>min</b><Btn square aria-label={t('More {x}', { x: t('Time').toLowerCase() })} onClick={() => step(1)}>+</Btn>
      </div></Card>
      {last > 0 && last !== minutes && <Btn onClick={() => setMinutes(last)}>{t('Up to your last set, {n} min', { n: last })}</Btn>}
      <Btn kind="main" big onClick={() => { run(fixClock(split, minutes)); onClose(); }}>{t('Save')}</Btn>
    </Popup>
  );
};
