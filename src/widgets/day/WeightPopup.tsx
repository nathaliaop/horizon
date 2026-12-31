import { num, t } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { logWeight } from '@/domain/actions';
import { readKg, trend, weighIns } from '@/domain/body';
import { monthDay } from '@/domain/dates';
import { useDay } from '@/state/day';
import { run } from '@/state/store';
import { Btn, Popup } from '@/ui/kit';

/** Type what the scale says and save. It opens ready to type, with the last weight already in. */
export const WeightPopup = ({ onClose }: { onClose: () => void }) => {
  const { state, on } = useDay();
  const past = trend(weighIns(state)).filter((p) => p.date < on).at(-1);
  const [text, setText] = useState(() => { const old = state.days[on]?.weightKg ?? past?.kg; return old ? num(old, 1) : ''; });
  const kg = readKg(text);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { field.current?.focus(); field.current?.select(); }, []);
  const step = (d: number) => setText(num(readKg(String(Math.round(((kg ?? past?.kg ?? 65) + d) * 10) / 10)) ?? kg ?? 65, 1));
  const diff = past && kg !== null ? Math.round((kg - past.kg) * 10) / 10 : null;
  const save = () => { if (kg === null) return; run(logWeight(kg, on)); onClose(); };
  return (
    <Popup title={t('Log weight')} label={t('Log weight')} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="weigh">
          <Btn square aria-label={t('Less {x}', { x: '0.1 kg' })} onClick={() => step(-0.1)}>−</Btn>
          <label><input ref={field} inputMode="decimal" enterKeyHint="done" autoComplete="off" aria-label={t('Weight in kilos')} value={text} placeholder={num(65, 1)} onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 5))} />kg</label>
          <Btn square aria-label={t('More {x}', { x: '0.1 kg' })} onClick={() => step(0.1)}>+</Btn>
        </div>
        {past && diff !== null && <p className="muted center">{diff === 0 ? t('Same as {date}', { date: monthDay(past.date) }) : t('{x} kg since {date}', { x: `${diff > 0 ? '+' : '−'}${num(Math.abs(diff), 1)}`, date: monthDay(past.date) })}</p>}
        <Btn kind="main" big type="submit" disabled={kg === null}>{t('Save')}</Btn>
      </form>
    </Popup>
  );
};
