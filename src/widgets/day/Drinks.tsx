import { num, t } from '@/i18n';
import { useState } from 'react';
import { addCan, addWater, removeCan } from '@/domain/actions';
import { clockOf } from '@/domain/dates';
import { CAN_MG, roomForCan } from '@/domain/day';
import { useDay } from '@/state/day';
import { BigBolt, Drink, Ground } from '@/ui/art/shapes';
import { Btn, Fact, Num, Tile, TileCover } from '@/ui/kit';
import { TimePopup } from '@/ui/TimePopup';

/** Takes back the last one. */
const Less = ({ label, onClick }: { label: string; onClick: () => void }) => <button type="button" className="less" aria-label={label} onClick={onClick}>−</button>;
/** What goes in, drawn, with how much of it underneath. */
const Pour = ({ icon, amount, label = `+${amount}`, onClick, disabled = false }: { icon: 'glass' | 'bottle' | 'can'; amount: number; label?: string; onClick: () => void; disabled?: boolean }) => (
  <Btn className="pour" aria-label={label} title={label} onClick={onClick} disabled={disabled}><Drink of={icon} size={32} /><span>+{amount}</span></Btn>
);

export const WaterTile = () => {
  const { day, run } = useDay();
  const drink = (ml: number) => run(addWater(ml));
  const share = Math.min(1, day.waterMl / day.targets.waterMl);
  return (
    <div className="tile water" style={{ background: 'var(--w0)', color: 'var(--w-ink)' }}>
      <svg className="art" aria-hidden="true" viewBox="0 0 120 200" preserveAspectRatio="none" style={{ transform: `translateY(${31 + (1 - share) * 62}%)`, transition: 'transform .8s cubic-bezier(.2,.9,.3,1)' }}>
        <Ground d="M0 6L120 0V210H0Z" fill="var(--w1)" /><Ground d="M0 34L120 44V210H0Z" fill="var(--w2)" /><Ground d="M0 92L120 80V210H0Z" fill="var(--w3)" />
      </svg>
      <TileCover label={t('Add a glass of water')} onClick={() => drink(250)} />
      {day.waterMl > 0 && <Less label={t('Take back {n} ml', { n: 250 })} onClick={() => drink(-250)} />}
      <div className="in">
        <span className="lab">{t('Water')}</span><Num size={34}>{num(day.waterMl)}</Num><span>{t('of {n} ml', { n: num(day.targets.waterMl) })}</span>
        <span className="cols2" style={{ marginTop: 'auto', gap: 8 }}>
          <Pour icon="glass" amount={250} onClick={() => drink(250)} /><Pour icon="bottle" amount={750} onClick={() => drink(750)} />
        </span>
      </div>
    </div>
  );
};

/** A can has its time, because of the hour caffeine should stop. On a day gone by, that has to be asked. */
export const CaffeineTile = () => {
  const { day, past, run } = useDay();
  const [asking, setAsking] = useState(false);
  const add = () => { if (!roomForCan(day)) return; if (past) setAsking(true); else run(addCan(clockOf(new Date()))); };
  return <>
    <Tile tone="yellow" cover={{ label: '', onClick: add }} art={<BigBolt x={136} y={106} s={0.78} />}>
      {day.cans.length > 0 && <Less label={t('Take back a can')} onClick={() => run(removeCan)} />}
      <Fact label={t('Caffeine')} value={num(day.cans.length * CAN_MG)} unit="mg" size={30} />
      <span className="foot"><Pour icon="can" amount={CAN_MG} label={t('Add a can')} onClick={add} disabled={!roomForCan(day)} /></span>
    </Tile>
    {asking && <TimePopup title={t('Caffeine')} value={day.cans.at(-1) ?? '10:00'} tone="yellow" onSet={(clock) => run(addCan(clock))} onClose={() => setAsking(false)} />}
  </>;
};
