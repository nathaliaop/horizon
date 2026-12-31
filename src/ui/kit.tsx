import { say, t } from '@/i18n';
import { useLayoutEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import type { Tone } from './art/scenes';
import { Icon, type IconName } from './icons';

export type { Tone };
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export const Num = ({ children, size, color }: { children: ReactNode; size: number; color?: string }) => (
  <span className="num" style={{ fontSize: size, lineHeight: 1, ...(color ? { color } : {}) }}>{children}</span>
);

/** Makes the body of a tile answer too when it already holds buttons. Without a label it repeats one of them, so screen readers skip it. */
export interface Cover { label?: string; onClick: () => void }
export const TileCover = ({ label, onClick }: Cover) => <button type="button" className="cover" onClick={onClick} {...(label ? { 'aria-label': label } : { 'aria-hidden': true, tabIndex: -1 })} />;
interface TileProps { tone: Tone; art?: ReactNode; box?: string; size?: 'tall' | 'wide' | undefined; height?: number; fit?: string; children?: ReactNode; onClick?: () => void; pressed?: boolean; label?: string; /** Only tells a state and cannot be tapped: pale while it is not true. */ asleep?: boolean; cover?: Cover }
/** Coloured paper tile with an illustration behind its content. */
export const Tile = ({ tone, art, box = '0 0 173 164', size, height, fit = 'xMaxYMax slice', children, onClick, pressed, label, cover, asleep }: TileProps) => {
  const inner = <>{art && <svg className="art" aria-hidden="true" viewBox={box} preserveAspectRatio={fit}>{art}</svg>}{cover && <TileCover {...cover} />}<span className="in" style={{ display: 'flex' }}>{children}</span></>;
  const cls = cx('tile', `t-${tone}`, size, asleep !== undefined && 'status', asleep && 'asleep');
  const style = height ? { height } : undefined;
  return onClick
    ? <button type="button" className={cls} style={style} onClick={onClick} aria-pressed={pressed} aria-label={label}>{inner}</button>
    : <div className={cls} style={style}>{inner}</div>;
};
export const Fact = ({ label, value, unit, size = 34 }: { label: string; value: ReactNode; unit?: ReactNode; size?: number }) => (
  <span><span className="lab" style={{ display: 'block' }}>{label}</span><span className="val" style={{ display: 'block' }}><Num size={size}>{value}</Num>{unit && <> {unit}</>}</span></span>
);
export const Card = ({ title, side, tone, night, children, className }: { title?: ReactNode; side?: ReactNode; tone?: Tone | undefined; night?: boolean; children: ReactNode; className?: string }) => (
  <section className={cx('card', tone && `tinted t-${tone}`, night && 'night tinted t-night', className)}>
    {title && <div className="card-head"><h2>{title}</h2>{side !== undefined && <span>{side}</span>}</div>}
    {children}
  </section>
);

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'plain' | 'main' | 'soft'; big?: boolean; fill?: boolean; square?: boolean };
export const Btn = ({ kind = 'plain', big, fill, square, className, ...rest }: BtnProps) => (
  <button type="button" className={cx('btn', kind !== 'plain' && kind, big && 'big', fill && 'fill', square && 'sq', className)} {...rest} />
);
/** `dot` says what is new behind it, for who cannot see the dot. */
export const IconBtn = ({ icon, label, dot, here, onClick }: { icon: IconName; label: string; dot?: string | undefined; /** Its page is the one open. */ here?: boolean; onClick: () => void }) => (
  <button type="button" className="icon-btn" aria-label={label} aria-current={here ? 'page' : undefined} aria-description={dot} title={label} onClick={onClick}><Icon name={icon} />{dot && <i className="dot" />}</button>
);

export function Seg<T extends string | number>({ options, value, onPick, label, small, className }: {
  options: readonly (T | { value: T; label: string })[]; value: T | undefined; onPick: (v: T) => void; label: string; small?: boolean; className?: string;
}) {
  return (
    <div className={cx('seg', small && 'small', className)} role="group" aria-label={label}>
      {options.map((o) => {
        const x = typeof o === 'object' ? o : { value: o, label: String(o) };
        return <button key={x.value} type="button" aria-pressed={x.value === value} onClick={() => onPick(x.value)}>{say(x.label)}</button>;
      })}
    </div>
  );
}
export const Bar = ({ value, deep, style, label }: { value: number; deep?: boolean; style?: CSSProperties; label?: string }) => (
  <span className={cx('bar', deep && 'deep')} style={{ display: 'block', ...style }} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    <i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
  </span>
);
export const Check = ({ on, white }: { on: boolean; white?: boolean }) => (
  <span className={cx('check', on && 'on', white && 'white')}>{on && <Icon name="check" size={18} weight={3} />}</span>
);
export const CheckLine = ({ name, sub, side, on, onToggle, lead }: { name: string; sub?: ReactNode; side?: ReactNode; on: boolean; onToggle: () => void; lead?: ReactNode }) => (
  <button type="button" className="line" aria-pressed={on} onClick={onToggle}>
    {lead}<span className="grow"><span className="name">{name}</span>{sub && <span className="sub">{sub}</span>}</span>
    {side && <span className="sm muted">{side}</span>}<Check on={on} />
  </button>
);
export const Line = ({ name, sub, children }: { name: ReactNode; sub?: ReactNode; children?: ReactNode }) => (
  <div className="line"><span className="grow"><span className="name">{name}</span>{sub && <span className="sub">{sub}</span>}</span>{children}</div>
);
export const Switch = ({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) => (
  <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} onClick={onToggle}><i /></button>
);
export const Steps = ({ label, onLess, onMore }: { label: string; onLess: () => void; onMore: () => void }) => (
  <span className="row" style={{ gap: 8, width: '100%' }}>
    <Btn fill aria-label={t('Less {x}', { x: label })} onClick={onLess}>−</Btn><Btn fill aria-label={t('More {x}', { x: label })} onClick={onMore}>+</Btn>
  </span>
);
/** Tile with one number and its two buttons, used across the logging windows. */
export const StepTile = ({ tone, label, value, unit, onLess, onMore }: { tone: Tone; label: string; value: string; unit?: string; onLess: () => void; onMore: () => void }) => (
  <Tile tone={tone}><Fact label={label} value={value} unit={unit} size={32} /><span style={{ height: 8 }} /><Steps label={label.toLowerCase()} onLess={onLess} onMore={onMore} /></Tile>
);

/** Centred popup on the native dialog, so focus stays inside and Escape closes it. React also passes on the Escape of a popup inside, which is not this one's. */
export const Popup = ({ title, label, head, onClose, children }: { title?: string; label: string; head?: ReactNode; onClose: () => void; children: ReactNode }) => {
  const ref = useRef<HTMLDialogElement>(null);
  // Open before the content's own effects run, so what is inside can measure and scroll.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    // One popup can open over another, and closing it leaves the page under both still.
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = 'hidden';
    return () => { style.overflow = before; };
  }, []);
  return (
    <dialog ref={ref} className="popup" aria-label={label} onCancel={(e) => { e.preventDefault(); if (e.target === ref.current) onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="stack">
        <div className="popup-head">{head ?? <h2>{title}</h2>}<button type="button" className="close" aria-label={t('Close')} onClick={onClose}><Icon name="x" weight={2.4} /></button></div>
        {children}
      </div>
    </dialog>
  );
};
