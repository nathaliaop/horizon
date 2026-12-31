import { say, t } from '@/i18n';
import { useEffect, useState } from 'react';
import { setMove } from '@/domain/actions';
import { HOW_TO } from '@/domain/catalog/howto';
import { LIFT_DAYS, MOBILITY, movesFor, STRETCHES, type Mobility } from '@/domain/catalog/workouts';
import { dayName, dayShort, stopwatch, weekStart, type DateKey } from '@/domain/dates';
import type { DayLog, HorizonState } from '@/domain/types';
import { dayOf, MOBILITY_COUNTS, morningPlan, moveSets, outliveMoves, sessionsOf, STRETCH_COUNTS, stretchMoves, weekDates } from '@/domain/day';
import { run, useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { Person } from '@/ui/art/people';
import type { Tone } from '@/ui/art/scenes';
import { Icon } from '@/ui/icons';
import { Btn, Card, Num, Popup, Seg } from '@/ui/kit';
import { Page, TrainTabs } from '@/ui/Page';
import { HowToTab } from './HowToTabs';
import { holdTimer } from './rest';

const TONES: readonly Tone[] = ['coral', 'yellow', 'aqua', 'lilac', 'green', 'pink'];

/** Two short routines: the Outlive moves of every morning, and the stretches that close a strength session. */
export type Part = 'morning' | 'after';
/** The one to open on: where a hold is being timed, or the stretches on a day of strength once the morning is done. */
export const partNow = (state: HorizonState, day: DayLog, today: DateKey, timed: string): Part => {
  const at = weekDates(weekStart(today)).indexOf(today);
  const lifting = LIFT_DAYS.includes(at) || sessionsOf(day).length > 0;
  const morning = movesFor(at, morningPlan(state, today).moves);
  return STRETCHES.some((m) => timed.startsWith(`${m.id} `)) || (lifting && !morning.some((m) => moveSets(day, m.id).includes(false))) ? 'after' : 'morning';
};

/** `only` is the routine picked in the list of a computer. */
export const Stability = ({ only }: { only?: Part }) => {
  const { state, day, today } = useHorizon();
  const wide = useWide();
  const hold = holdTimer.use();
  const dates = weekDates(weekStart(today));
  const at = dates.indexOf(today);
  const plan = morningPlan(state, today);
  const lists: Record<Part, readonly Mobility[]> = { morning: movesFor(at, plan.moves), after: STRETCHES };
  // One move at a time, starting where they left off.
  const undone = (m: Mobility) => moveSets(day, m.id).includes(false);
  const [part, setPart] = useState<Part>(() => only ?? partNow(state, day, today, hold.tag));
  const moves = lists[part];
  const [i, setI] = useState(() => { const timed = moves.findIndex((m) => hold.tag.startsWith(`${m.id} `)); return timed >= 0 ? timed : Math.max(0, moves.findIndex(undone)); });
  const m = moves[i] ?? moves[0]!;
  const [how, setHow] = useState(false);
  const sets = moveSets(day, m.id);
  const up = sets.indexOf(false);
  const mine = hold.tag.startsWith(`${m.id} `);
  const side = mine && (hold.tag.endsWith('2') || hold.over) ? 2 : 1;
  const left = mine && !hold.over ? hold.left : m.hold ?? 0;
  const going = mine && hold.running;
  const minutes = Math.ceil(moves.reduce((n, x) => n + moveSets(day, x.id).filter((on) => !on).length * (MOBILITY.includes(x) ? 8 / 6 : 1), 0));
  const pick = (to: Part) => { setPart(to); setI(Math.max(0, lists[to].findIndex(undone))); setHow(false); };
  const morning = part === 'morning';
  const shown = morning ? dates : dates.filter((d, k) => LIFT_DAYS.includes(k) || stretchMoves(dayOf(state, d)) >= STRETCH_COUNTS);
  const count = (d: DateKey) => (morning ? outliveMoves : stretchMoves)(dayOf(state, d));
  const full = (d: DateKey) => count(d) >= (morning ? MOBILITY_COUNTS : STRETCH_COUNTS);
  /** The last set of a move brings in the next one still to do. */
  const mark = (move: Mobility, next: boolean[]) => {
    run(setMove(move.id, next));
    if (next.includes(false) || !moves.includes(move)) return;
    const from = moves.indexOf(move);
    const to = [...moves.slice(from + 1), ...moves.slice(0, from)].find(undone);
    if (to && move.id === m.id) setI(moves.indexOf(to));
  };
  const act = () => {
    if (!m.hold) mark(m, sets.map((on, k) => on || k === up));
    else if (going) holdTimer.pause();
    else holdTimer.start(m.hold, left, `${m.id} ${side}`);
  };
  // Both sides held: that is the set.
  useEffect(() => {
    const [id, last] = hold.tag.split(' ');
    const move = [...lists.morning, ...STRETCHES].find((x) => x.id === id);
    if (!hold.over || last !== '2' || !move) return;
    holdTimer.reset(hold.total);
    const all = moveSets(day, move.id);
    const n = all.indexOf(false);
    if (n >= 0) mark(move, all.map((on, k) => on || k === n));
  });
  const turn = (to: number) => { setI(to); setHow(false); };
  const step = (to: number, sign: string) => { const x = moves[to]; return x ? <Btn onClick={() => turn(to)}>{sign === '‹' && '‹\u00a0'}{say(x.name)}{sign === '›' && '\u00a0›'}</Btn> : <span />; };
  const toGo = minutes ? t('About {n} min left', { n: minutes }) : t('All done for today');
  return (
    <Page tabs={<TrainTabs at="stability" />} title={only === 'after' ? t('Stretches') : only ? t('Morning moves') : t('Stability')} side={t('Move {n} of {m}', { n: i + 1, m: moves.length })}>
      {!wide && <Seg label={t('When')} options={[{ value: 'morning', label: t('Morning') }, { value: 'after', label: t('Stretches') }]} value={part} onPick={pick} />}
      {!wide && <ol className="dashes" aria-hidden="true">{moves.map((x, k) => <li key={x.id} className={!undone(x) ? 'on' : k === i ? 'at' : undefined} />)}</ol>}
      <section className={`card one-move t-${TONES[i % TONES.length]}`}>
        <div className="between"><h2>{say(m.name)}</h2><Btn onClick={() => setHow(true)}>{t('How to')}</Btn></div>
        <p>{say(m.dose)}</p>
        <svg aria-hidden="true" viewBox="0 62 173 130"><Person pose={m.id} /></svg>
        {m.hold && <span role="timer"><Num size={56}>{stopwatch(left)}</Num></span>}
        <p>{up < 0 ? t('Done for today') : m.hold ? t('Set {n} of 2, side {m}', { n: up + 1, m: side }) : t('Set {n} of 2', { n: up + 1 })}</p>
        {up >= 0 ? <Btn kind="main" big fill className="go" onClick={act}>{m.hold ? <><Icon name={going ? 'pause' : 'play'} size={18} weight={3} /> {going ? t('Pause') : t('Start')}</> : t('Set {n} done', { n: up + 1 })}</Btn>
          : <Btn big fill className="go" onClick={() => run(setMove(m.id, sets.map(() => false)))}>{t('Do it again')}</Btn>}
      </section>
      {!wide && <div className="cols2 steps2">{step(i - 1, '‹')}{step(i + 1, '›')}</div>}
      {!wide && <p className="sm muted" style={{ textAlign: 'center', margin: 0 }}>{toGo}</p>}
      {wide && <Card title={t('Moves')} side={toGo} className="moves">{moves.map((x, k) => (
        <button key={x.id} type="button" className="line" aria-pressed={k === i} aria-label={`${say(x.name)}, ${t('{n} of {m}', { n: moveSets(day, x.id).filter(Boolean).length, m: moveSets(day, x.id).length })}`} onClick={() => turn(k)}>
          <span className="grow"><span className="name">{say(x.name)}</span><span className="sub">{say(x.dose)}</span></span>
          <span className="dots" aria-hidden="true">{moveSets(day, x.id).map((on, n) => <i key={n} className={on ? 'on' : ''} />)}</span>
        </button>))}</Card>}
      <Card night className="next-column" title={morning ? t('Every morning') : t('After every strength session')}>
        <p>{morning ? t('{n} moves, a few minutes, before the day starts.', { n: plan.moves }) : t('About 12 min, while you are still warm.')}</p>
        <ol className={`week${morning ? '' : ' days4'}`} style={{ marginTop: 10, ...(shown.length > 4 && !morning ? { gridTemplateColumns: `repeat(${shown.length}, 1fr)` } : {}) }}>{shown.map((d) => { const n = count(d); return (
          <li key={d} aria-current={d === today ? 'date' : undefined}><span aria-hidden="true">{dayShort(d)}</span><i role="img" aria-label={`${dayName(d)}, ${full(d) ? t('session done') : t('{n} of {m}', { n, m: morning ? plan.moves : STRETCHES.length })}`} className={full(d) ? 'on' : n ? 'some' : 'plan'}>{full(d) ? <Icon name="check" size={18} weight={3.4} /> : n || null}</i></li>); })}</ol>
        {morning && plan.toNext !== null && <p className="sm" style={{ marginTop: 10 }}>{t('After {n} more mornings, one more move joins.', { n: plan.toNext })}</p>}
      </Card>
      {how && HOW_TO[m.id] && <Popup title={say(m.name)} label={say(m.name)} onClose={() => setHow(false)}>
        <p className="muted" style={{ margin: '0 4px' }}>{say(m.dose)}</p>
        <HowToTab ex={m} how={HOW_TO[m.id]!} art={<svg aria-hidden="true" viewBox="0 62 173 130" style={{ width: '100%', maxHeight: 170 }}><Person pose={m.id} /></svg>} />
      </Popup>}
    </Page>
  );
};
