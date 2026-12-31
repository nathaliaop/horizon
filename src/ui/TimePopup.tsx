import { t } from '@/i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Tone } from './art/scenes';
import { Btn, Popup } from './kit';

const ROW = 48;
const two = (n: number) => String(n).padStart(2, '0');
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

/** A column that rolls. The number resting on the middle band is the chosen one. */
const Wheel = ({ label, options, value, onPick }: { label: string; options: readonly number[]; value: number; onPick: (n: number) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const start = useRef(options.indexOf(value));
  useEffect(() => { if (box.current) box.current.scrollTop = start.current * ROW; }, []);
  return (
    <div ref={box} className="wheel" role="group" aria-label={label} onScroll={(e) => { const n = options[Math.round(e.currentTarget.scrollTop / ROW)]; if (n !== undefined && n !== value) onPick(n); }}>
      {options.map((n, i) => <button key={n} type="button" aria-pressed={n === value} onClick={() => { onPick(n); box.current?.scrollTo({ top: i * ROW, behavior: 'smooth' }); }}>{two(n)}</button>)}
    </div>
  );
};

/**
 * The app's own clock, so the phone's never shows.
 * `from` is the hour at the top: a bedtime starts at noon, so midnight follows 23.
 */
export const TimePopup = ({ title, value, tone, art, from = 0, onSet, onClose }: { title: string; value: string; tone: Tone; art?: ReactNode; from?: number; onSet: (time: string) => void; onClose: () => void }) => {
  const [first] = useState(() => value.split(':').map(Number));
  const [hour, setHour] = useState(first[0] ?? 0);
  const [minute, setMinute] = useState(first[1] ?? 0);
  const [hours] = useState(() => Array.from({ length: 24 }, (_, i) => (i + from) % 24));
  const time = `${two(hour)}:${two(minute)}`;
  return (
    <Popup title={title} label={title} onClose={onClose}>
      <div className={`tile t-${tone} clock`}>
        {art && <svg className="art" aria-hidden="true" viewBox="0 0 334 300" preserveAspectRatio="xMidYMax slice">{art}</svg>}
        <div className="wheels"><Wheel label={t('Hours')} options={hours} value={hour} onPick={setHour} /><b aria-hidden="true">:</b><Wheel label={t('Minutes')} options={MINUTES} value={minute} onPick={setMinute} /></div>
      </div>
      <Btn kind="main" big onClick={() => { onSet(time); onClose(); }}>{t('Save')}</Btn>
    </Popup>
  );
};
