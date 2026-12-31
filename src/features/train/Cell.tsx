import { useEffect, useState } from 'react';

/** Small number field. Keeps what is being typed, and falls back to the saved number when left empty. */
export const Cell = ({ value, label, max = 999, onSet }: { value: number; label: string; max?: number; onSet: (n: number) => void }) => {
  const [text, setText] = useState(String(value));
  useEffect(() => setText((old) => (Number(old) === value ? old : String(value))), [value]);
  return <input className="cell" inputMode="decimal" aria-label={label} value={text} onFocus={(e) => e.target.select()} onChange={(e) => {
    const v = e.target.value.replace(',', '.').replace(/[^\d.]/g, '');
    setText(v);
    if (v !== '' && Number.isFinite(Number(v))) onSet(Math.min(max, Number(v)));
  }} onBlur={() => setText(String(value))} />;
};
