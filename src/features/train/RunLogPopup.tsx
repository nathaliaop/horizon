import { loose, t } from '@/i18n';
import { useState } from 'react';
import { logPlanned } from '@/domain/actions';
import { lengthOf } from '@/domain/catalog/cardio';
import { weekFor, type PlanSlot } from '@/domain/catalog/running';
import { guideFor } from '@/domain/guided';
import { doneOn, kmAt, kmOf, onFoot, runOn } from '@/domain/pace';
import { weekOf } from '@/domain/run';
import { run, useHorizon } from '@/state/store';
import { Btn, Popup, StepTile } from '@/ui/kit';

/** A session of the plan done without the clock: how long, and how fast. The rest is worked out. */
export const RunLogPopup = ({ slot, onClose }: { slot: PlanSlot; onClose: () => void }) => {
  const { state, today } = useHorizon();
  const week = weekFor(weekOf(state, today), slot);
  const on = runOn(state, slot);
  // Machines and hills have no speed worth asking for.
  const hard = slot.zone === 'VO2' || !onFoot(on);
  const guide = guideFor(state, week, slot.zone);
  const [minutes, setMinutes] = useState(slot.zone === 'VO2' ? week.hard.minutes : week.minutes);
  const [speed, setSpeed] = useState(() => Math.round((kmAt(guide, lengthOf(guide)) / lengthOf(guide)) * 36_000) / 10);
  const km = hard ? 0 : kmOf(minutes, speed);
  const save = () => {
    run(logPlanned(slot, week, minutes, { ...doneOn(slot, on), ...(km ? { km } : {}) }));
    onClose();
  };
  return (
    <Popup title={t('What you did')} label={t('What you did')} onClose={onClose}>
      <div className={hard ? undefined : 'cols2'}>
        <StepTile tone="orange" label={t('Time')} value={String(minutes)} unit="min" onLess={() => setMinutes(Math.max(1, minutes - 1))} onMore={() => setMinutes(Math.min(300, minutes + 1))} />
        {!hard && <StepTile tone="blue" label={t('Average speed')} value={loose(speed)} unit="km/h" onLess={() => setSpeed(Math.max(2, Math.round(speed * 10 - 1) / 10))} onMore={() => setSpeed(Math.min(20, Math.round(speed * 10 + 1) / 10))} />}
      </div>
      <Btn kind="main" big onClick={save}>{t('Save')}</Btn>
    </Popup>
  );
};
