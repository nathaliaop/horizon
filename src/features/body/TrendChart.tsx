import { num, t } from '@/i18n';
import { useState, type PointerEvent } from 'react';
import { daysBetween, monthDay } from '@/domain/dates';
import type { DateKey } from '@/domain/dates';

/** One day: the exact number, where the line passes, and how to read it out. */
export interface ChartPoint { date: DateKey; raw: number; line: number; say: string }
const W = 358;
const LEFT = 38;
const RIGHT = 344;
/** One measure over time: a line, with the exact numbers as faint dots around it. Touch it to read a day. */
export const TrendChart = ({ name, points, goal, empty, color = 'var(--accent)' }: { name: string; points: readonly ChartPoint[]; goal: number | undefined; empty: string; color?: string | undefined }) => {
  const [at, setAt] = useState<number | null>(null);
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return <p style={{ padding: '24px 16px' }}>{empty}</p>;
  const span = Math.max(1, daysBetween(first.date, last.date));
  const all = points.flatMap((p) => [p.raw, p.line]);
  // A goal near enough joins the scale. One far away would flatten the line, so it waits at the edge it lies beyond.
  const near = goal !== undefined && Math.min(...all) - goal <= 6 && goal <= Math.max(...all) + 6;
  const beyond = goal === undefined || near ? null : goal < Math.min(...all) ? 'below' : 'above';
  const low = Math.floor(Math.min(...all, ...(near ? [goal] : [])) - 0.3);
  const top = Math.max(low + 2, Math.ceil(Math.max(...all, ...(near ? [goal] : [])) + 0.3));
  const jump = Math.max(1, Math.ceil((top - low) / 4));
  const marks = Array.from({ length: Math.floor((top - low) / jump) + 1 }, (_, i) => low + i * jump);
  const x = (p: ChartPoint) => (points.length === 1 ? (LEFT + RIGHT) / 2 : LEFT + 8 + (daysBetween(first.date, p.date) / span) * (RIGHT - LEFT - 16));
  const y = (kg: number) => (beyond === 'above' ? 60 : 34) + ((top - kg) / (top - low)) * (beyond ? 104 : 130);
  const goalAt = goal === undefined ? 0 : beyond === 'below' ? 172 : beyond === 'above' ? 36 : y(goal);
  const sel = at === null ? null : points[at];
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * W;
    setAt(points.reduce((best, p, i) => (Math.abs(x(p) - px) < Math.abs(x(points[best]!) - px) ? i : best), 0));
  };
  return (
    <svg role="img" aria-label={`${name}. ${t('From {a} to {b}, {from} to {to}', { a: num(first.line, 1), b: num(last.line, 1), from: monthDay(first.date), to: monthDay(last.date) })}`} viewBox={`0 0 ${W} 178`} style={{ width: '100%', touchAction: 'pan-y', display: 'block' }} onPointerLeave={() => setAt(null)} onPointerMove={pick} onPointerDown={pick}>
      {marks.map((m) => <g key={m}><path d={`M${LEFT} ${y(m)}H${RIGHT}`} stroke="var(--rule)" /><text x={LEFT - 8} y={y(m) + 4} fontSize="12" textAnchor="end" fill="var(--deep)">{m}</text></g>)}
      {goal !== undefined && <g className="goal-line"><path d={`M${LEFT} ${goalAt}H${RIGHT}`} stroke={color} strokeWidth="2" strokeDasharray="6 5" /><text x={beyond ? RIGHT : LEFT + 6} y={goalAt + (beyond === 'above' ? 15 : -6)} fontSize="13" fontWeight="800" textAnchor={beyond ? 'end' : 'start'} fill="var(--ink)" stroke="var(--sheet)" strokeWidth="4" paintOrder="stroke">{t('Goal')} {num(goal, 1)}{beyond && `, ${beyond === 'below' ? t('further down') : t('further up')}`}</text></g>}
      {points.map((p) => <circle key={p.date} cx={x(p)} cy={y(p.raw)} r={points.length > 40 ? 1.6 : 3} fill={color} opacity=".6" />)}
      <path className="trend-line" d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p.line).toFixed(1)}`).join('')} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.length <= 40 && points.every((p) => p.raw === p.line) && points.map((p) => <circle key={p.date} cx={x(p)} cy={y(p.raw)} r="4.5" fill={color} />)}
      <circle cx={x(last)} cy={y(last.line)} r="6" fill={color} stroke="var(--sheet)" strokeWidth="2.5" />
      {sel && <>
        <path d={`M${x(sel)} 28V168`} stroke="var(--deep)" strokeWidth="1.5" /><circle cx={x(sel)} cy={y(sel.raw)} r="5" fill="var(--ink)" stroke="var(--sheet)" strokeWidth="2" />
        <g transform={`translate(${Math.min(W - 176, Math.max(8, x(sel) - 84))} 4)`}><rect width="168" height="24" rx="8" fill="var(--ink)" /><text x="84" y="17" fontSize="13" fontWeight="800" textAnchor="middle" fill="var(--sheet)">{monthDay(sel.date)}, {sel.say}</text></g>
      </>}
    </svg>
  );
};

/** One of the lines drawn together, in kilos. */
export interface Series { key: string; color: string; points: readonly ChartPoint[] }
/** A finger's day stays after it lifts, so the numbers below can be read; a scroll that starts here picks nothing.
 * Several measures on one scale: how many kilos each has gained or lost since the start of the range. */
export const TogetherChart = ({ name, series, picked, onPick }: { name: string; series: readonly Series[]; picked: DateKey | null; onPick: (date: DateKey | null) => void }) => {
  const dates = [...new Set(series.flatMap((s) => s.points.map((p) => p.date)))].sort();
  const [first, last] = [dates[0], dates.at(-1)];
  if (!first || !last) return null;
  const lines = series.filter((s) => s.points.length > 1).map((s) => ({ ...s, points: s.points.map((p) => ({ date: p.date, kg: p.line - s.points[0]!.line })) }));
  const all = lines.flatMap((s) => s.points.map((p) => p.kg));
  const step = [0.5, 1, 2, 5, 10].find((n) => (Math.max(0, ...all) - Math.min(0, ...all)) / n <= 4) ?? 20;
  const low = Math.min(-1, Math.floor((Math.min(0, ...all) - 0.1) / step));
  const top = Math.max(1, Math.ceil((Math.max(0, ...all) + 0.1) / step));
  const span = Math.max(1, daysBetween(first, last));
  const x = (date: DateKey) => LEFT + 10 + (daysBetween(first, date) / span) * (RIGHT - LEFT - 20);
  const y = (kg: number) => 34 + ((top * step - kg) / ((top - low) * step)) * 130;
  const at = picked && dates.includes(picked) ? picked : null;
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * W;
    onPick(dates.reduce((best, d) => (Math.abs(x(d) - px) < Math.abs(x(best) - px) ? d : best), first));
  };
  const said = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n), step < 1 ? 1 : 0)}`;
  return (
    <svg className="together" role="img" aria-label={`${name}. ${t('From {from} to {to}', { from: monthDay(first), to: monthDay(last) })}`} viewBox={`0 0 ${W} 178`} style={{ width: '100%', touchAction: 'pan-y', display: 'block' }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') onPick(null); }} onPointerCancel={() => onPick(null)} onPointerMove={pick} onPointerDown={pick}>
      {Array.from({ length: top - low + 1 }, (_, i) => (low + i) * step).map((m) => <g key={m}><path d={`M${LEFT} ${y(m)}H${RIGHT}`} stroke={m === 0 ? 'var(--deep)' : 'var(--rule)'} /><text x={LEFT - 6} y={y(m) + 4} fontSize="12" textAnchor="end" fill="var(--deep)">{said(m)}</text></g>)}
      {at && <><path d={`M${x(at)} 28V168`} stroke="var(--deep)" strokeWidth="1.5" /><g transform={`translate(${Math.min(W - 78, Math.max(8, x(at) - 35))} 4)`}><rect width="70" height="24" rx="8" fill="var(--ink)" /><text x="35" y="17" fontSize="13" fontWeight="800" textAnchor="middle" fill="var(--sheet)">{monthDay(at)}</text></g></>}
      {lines.map((s) => (
        <g key={s.key} style={{ color: s.color }}>
          <path className="trend-line" d={s.points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.kg).toFixed(1)}`).join('')} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {s.points.map((p) => <circle key={p.date} cx={x(p.date)} cy={y(p.kg)} r={s.points.length > 40 ? 0 : 3} fill="currentColor" />)}
          {s.points.filter((p) => p.date === at || p === s.points.at(-1)).map((p) => <circle key={p.date} cx={x(p.date)} cy={y(p.kg)} r="5.5" fill="currentColor" stroke="var(--sheet)" strokeWidth="2" />)}
        </g>))}
    </svg>
  );
};
