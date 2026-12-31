import { num, say, t } from '@/i18n';
import { useState } from 'react';
import { assessmentsOf, bmiTrend, trend, weighIns } from '@/domain/body';
import { addDays, dayName, monthDay, type DateKey } from '@/domain/dates';
import type { Method } from '@/domain/types';
import { useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { Seg } from '@/ui/kit';
import { Menu } from '@/ui/Menu';
import { signed } from './Change';
import { goalsFrom } from './goals';
import { MEASURES, type Measured } from './measures';
import { TogetherChart, TrendChart, type ChartPoint, type Series } from './TrendChart';

type Shown = 'All' | 'Weight' | 'bmi' | Measured;
/** Weight, fat and lean are all kilos, so they share one chart. BMI joins them in points. */
const LINES = [['Weight', 'var(--l-weight)'], ['fat', 'var(--l-fat)'], ['lean', 'var(--l-lean)'], ['bmi', 'var(--l-bmi)']] as const;
const RANGES = { '1M': 30, '3M': 91, '1Y': 365 } as const;
/** Weight, fat, lean and BMI over time, all together or one by one. Fat and lean are those of one method. */
export const Trend = ({ method }: { method: Method }) => {
  const { state, today } = useHorizon();
  const wide = useWide();
  const [range, setRange] = useState<keyof typeof RANGES>('1M');
  const [chart, setChart] = useState<Shown>('All');
  const [picked, setPicked] = useState<DateKey | null>(null);
  const points = trend(weighIns(state));
  const goal = state.profile.goalKg;
  const list = assessmentsOf(state, method);
  const { aim, ...parts } = goalsFrom(list[0], goal);
  const from = addDays(today, -RANGES[range]);
  const measured = (of: Measured): ChartPoint[] => { const m = MEASURES[of]; return list.map((d) => ({ date: d.date, raw: m.delta(d), line: m.delta(d), say: [`${num(m.main(d), 1)}${m.unit}`, m.also(d)].filter(Boolean).join(' · ') })); };
  const weights: ChartPoint[] = points.map((p) => ({ date: p.date, raw: p.kg, line: p.avg, say: `${num(p.kg, 1)} kg` }));
  const bmis: ChartPoint[] = bmiTrend(points, state.profile.heightCm).map((p) => ({ date: p.date, raw: p.kg, line: p.avg, say: num(p.kg, 1) }));
  const kilos: Record<(typeof LINES)[number][0], ChartPoint[]> = { Weight: weights, fat: list.map((d) => ({ date: d.date, raw: d.fatKg, line: d.fatKg, say: '' })), lean: list.map((d) => ({ date: d.date, raw: d.leanKg, line: d.leanKg, say: '' })), bmi: bmis };
  const inRange = (line: readonly ChartPoint[]) => line.filter((p) => p.date >= from);
  const series: Series[] = LINES.map(([key, color]) => ({ key, color, points: inRange(kilos[key]) }));
  const together = series.some((x) => x.points.length > 1);
  const m = chart === 'All' || chart === 'Weight' || chart === 'bmi' ? null : MEASURES[chart];
  const line = chart === 'All' ? [] : chart === 'Weight' ? weights : chart === 'bmi' ? bmis : measured(chart);
  const seen = inRange(line);
  const metre = state.profile.heightCm / 100;
  const goals = { Weight: goal || undefined, fat: aim?.fatPct, lean: aim?.leanKg, bmi: goal && metre ? Math.round((goal / metre ** 2) * 10) / 10 : undefined };
  const both = { Weight: goal ? `${num(goal, 1)} kg` : '', bmi: goals.bmi ? num(goals.bmi, 1) : '', ...parts };
  const show = (x: Shown) => { setChart(x); setPicked(null); };
  const aims = chart === 'All' ? undefined : goals[chart];
  const legend = chart === 'All' ? t('Kilos up or down since the first day shown, and points for BMI. Touch the chart to read a day.') : chart === 'Weight' ? t('Line: 7-day average. Dots: each weigh-in.')
    : chart === 'bmi' ? t('Line: 7-day average. Dots: each weigh-in. BMI cannot tell muscle from fat.') : t(method === 'Skinfold' ? 'Each dot is a skinfold assessment.' : 'Each dot is a BIA assessment.');
  const empty = chart === 'bmi' && !metre ? t('Your height, in Settings, gives your BMI.') : line.length ? t('Nothing in this range yet.') : m ? t('Your first assessment starts the line.') : t('Your first weigh-in starts the line.');
  const ends = chart === 'All' ? series.flatMap((x) => x.points.map((p) => p.date)).sort() : seen.map((p) => p.date);
  /** For the measure shown, or all four: what each thing was on the day under her finger, or is now. */
  const rows = (['Weight', 'fat', 'lean', 'bmi'] as const).map((of) => {
    const all = of === 'Weight' ? weights : of === 'bmi' ? bmis : measured(of);
    const upTo = picked ? all.filter((p) => p.date <= picked) : all;
    const shown = inRange(upTo);
    const [was, now] = of === 'fat' || of === 'lean' ? [shown[0], shown.at(-1)].map((p) => list.find((d) => d.date === p?.date)) : [];
    return { of, moved: was && now && of !== 'Weight' && of !== 'bmi' ? MEASURES[of].moved(was, now) : `${signed((shown.at(-1)?.line ?? 0) - (shown[0]?.line ?? 0))}${of === 'Weight' ? ' kg' : ''}`, name: of === 'Weight' ? t('Weight') : of === 'bmi' ? t('BMI') : t(MEASURES[of].name), color: LINES.find(([k]) => k === of)?.[1], last: upTo.at(-1), first: shown[0], end: shown.at(-1) };
  }).filter((r) => r.last && (chart === 'All' || chart === r.of));
  const newest = ends.at(-1) ?? today;
  const reading = picked ?? newest;
  const nameOf = (key: (typeof LINES)[number][0]) => (key === 'Weight' ? t('Weight') : key === 'bmi' ? t('BMI') : key === 'fat' ? t('Fat') : t('Lean|short'));
  return (
    <section className="card trend" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="card-head" style={{ padding: '16px 16px 0' }}><h2>{t('Trend')}</h2></div>
      {!wide && <div style={{ padding: '12px 16px 0', display: 'grid', gap: 8 }}><Seg small label={t('Measure')} options={[{ value: 'All', label: t('All|measures') }, { value: 'Weight', label: t('Weight') }, { value: 'fat', label: t('Fat') }, { value: 'lean', label: t('Lean|short') }, { value: 'bmi', label: t('BMI') }] as const} value={chart} onPick={show} /></div>}
      {chart === 'All' ? together ? <TogetherChart name={t('Weight, fat and lean')} series={series} picked={picked} onPick={setPicked} /> : <p style={{ padding: '24px 16px' }}>{t('Two weigh-ins or two assessments start the lines.')}</p>
        : <TrendChart name={m ? t(m.name) : chart === 'bmi' ? t('BMI') : t('Weight')} points={seen} goal={aims} empty={empty} color={LINES.find(([k]) => k === chart)?.[1]} />}
      {(weights.length > 0 || list.length > 0) && <div className="trend-foot"><div className="between sm"><span>{ends[0] && monthDay(ends[0])}</span><span>{ends.length > 1 && monthDay(ends.at(-1)!)}</span></div>
        <div className="between key">{wide ? (
            // On a computer the names under the chart choose the line, in place of the menu above it.
            <div className="lines" role="group" aria-label={t('Measure')}>{LINES.map(([key, color]) => <button key={key} type="button" aria-pressed={chart === key} onClick={() => show(chart === key ? 'All' : key)}><i aria-hidden="true" style={{ background: color }} />{nameOf(key)}</button>)}</div>
          ) : chart === 'All' && together && <ul className="lines">{LINES.map(([key, color]) => <li key={key}><i aria-hidden="true" style={{ background: color }} />{nameOf(key)}</li>)}</ul>}
          <Menu label={t('Range')} options={(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((x) => ({ value: x, label: say(x) }))} value={range} onPick={(x) => { setRange(x); setPicked(null); }} /></div>
        {rows.length > 0 && <div className="measures" aria-live="off">
          {chart === 'All' && <div className="between reading"><h3>{dayName(reading)}, {monthDay(reading)}</h3></div>}
          {rows.map((r) => (
          <div key={r.of} className="line"><i aria-hidden="true" style={{ background: r.color ?? 'transparent' }} /><span className="grow"><b className="name">{r.name}</b>{r.first && r.end && r.first !== r.end && <span className="sm change"><b>{r.moved}</b> {t('since {date}', { date: monthDay(r.first.date) })}</span>}{both[r.of] && <span className="sm">{t('goal {x}', { x: both[r.of] })}</span>}</span><b className="nowrap">{r.last?.say}</b></div>))}
        </div>}
        <p className="sm muted" style={{ margin: 0 }}>{legend}</p></div>}
    </section>
  );
};
