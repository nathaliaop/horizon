import { loose, t } from '@/i18n';
import { setSpeeds } from '@/domain/actions';
import { onFoot, routineOn, speedsOn } from '@/domain/pace';
import type { RunOn } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import { Btn, Popup, StepTile } from '@/ui/kit';

/** The fast and the easy number. Every run of the plan shares one pair; stairs and bike keep their own. */
export const SpeedsPopup = ({ on, onClose }: { on: RunOn; onClose: () => void }) => {
  const { state } = useHorizon();
  const now = speedsOn(state, on);
  const [fast, easy] = [now.fast.a, now.easy.a];
  const [unit, step] = on === 'Bike' ? [t('level'), 1] : ['km/h', 0.1];
  const by = (n: number, way: 1 | -1) => Math.min(20, Math.max(step, Math.round((n + way * step) * 10) / 10));
  const foot = onFoot(on);
  return (
    <Popup title={t('Your speeds')} label={t('Your speeds')} onClose={onClose}>
      <StepTile tone="orange" label={foot ? t('Jog') : t('Push')} value={loose(fast)} unit={unit} onLess={() => run(setSpeeds(on, { fast: by(fast, -1), easy }))} onMore={() => run(setSpeeds(on, { fast: by(fast, 1), easy }))} />
      <StepTile tone="blue" label={foot ? t('Walk') : t('Easy|effort')} value={loose(easy)} unit={unit} onLess={() => run(setSpeeds(on, { fast, easy: by(easy, -1) }))} onMore={() => run(setSpeeds(on, { fast, easy: by(easy, 1) }))} />
      {foot && <p className="sm muted" style={{ margin: '0 4px' }}>{t('Every run of the plan uses these, and so does the distance.')}</p>}
      {state.cardioPlans[routineOn(on).id] && <Btn onClick={() => run(setSpeeds(on, null))}>{t('Back to the suggestion')}</Btn>}
      <Btn kind="main" big onClick={onClose}>{t('Done')}</Btn>
    </Popup>
  );
};
