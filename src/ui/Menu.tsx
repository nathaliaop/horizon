import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

/** The tab bar covers this much of the bottom. */
const NAV = 84;

/** A bordered button with the choice, and a short list that opens right under it, or above it when the bottom of the screen is near. */
export function Menu<T extends string | number>({ label, options, value, onPick }: { label: string; options: readonly { value: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const toggle = () => {
    const at = box.current?.getBoundingClientRect();
    // A big monitor draws everything larger than its measures here.
    const zoom = at && box.current?.offsetHeight ? at.height / box.current.offsetHeight : 1;
    const tall = Math.min(286, options.length * 44 + 20) * zoom;
    if (at) setUp(at.bottom + tall > innerHeight - NAV && at.top > tall);
    setOpen(!open);
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const now = options.find((o) => o.value === value)?.label ?? '';
  return (
    <span className="menu" ref={box}>
      <button type="button" className="menu-btn" aria-label={`${label}: ${now}`} aria-expanded={open} onClick={toggle}><span>{now}</span><Icon name="down" size={14} weight={3.2} /></button>
      {open && <span className={up ? 'menu-list up' : 'menu-list'} role="group" aria-label={label}>{options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => { onPick(o.value); setOpen(false); }}><span className="grow">{o.label}</span>{o.value === value && <Icon name="check" size={16} weight={3.4} />}</button>))}</span>}
    </span>
  );
}
