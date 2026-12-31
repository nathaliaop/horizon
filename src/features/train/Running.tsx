import { RaceCard, raceName } from './RaceCard';
import { loose, say, t } from '@/i18n';
import { useLayoutEffect, useRef, useState } from 'react';
import { setRunOn, startRun } from '@/domain/actions';
import { weekday, type DateKey } from '@/domain/dates';
import { effortTime, FIVE_K_WEEKS, hardText, PLAN_SLOTS, PLAYS, roundsText, RUN_PLAN, weekFor, Z2_WEEKLY_MIN, type PlanWeek } from '@/domain/catalog/running';
import { guideFor } from '@/domain/guided';
import { onFoot, RUN_WHERE, runOn, streetFor } from '@/domain/pace';
import { raceStage, weekOf, weekView } from '@/domain/run';
import type { HorizonState, Id, Play, RunOn } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import { ActivityPicture, Runner } from '@/ui/art/people';
import { Cut } from '@/ui/art/shapes';
import { Icon } from '@/ui/icons';
import { Bar, Btn, Card, Seg } from '@/ui/kit';
import { Page, TrainTabs } from '@/ui/Page';
import { PlayPopup } from './PlayPopup';
import { RunLogPopup } from './RunLogPopup';
import { RunNow } from './RunNow';
import { SpeedsPopup } from './SpeedsPopup';
import { dialText } from './dials';
import { Finished, PastRunsPopup, PlanPopup } from './TrainPopups';

/** Warm-up, every round, cool-down: drawn to scale. */
const Strip = ({ week, hard }: { week: PlanWeek; hard: boolean }) => {
  const [n, up, down] = hard ? [week.hard.rounds, week.hard.pushSec, week.hard.easySec] : [week.rounds, week.jogSec, week.walkSec];
  const total = 600 + n * (up + down);
  const x = (s: number) => (s / total) * 326;
  const rounds = Array.from({ length: n }, (_, i) => 300 + i * (up + down));
  const box = (from: number, len: number, tall: boolean, key: string) => <rect key={key} x={x(from)} y={tall ? 0 : 14} width={Math.max(0, x(len) - 1)} height={tall ? 40 : 26} rx="3" fill={tall ? 'var(--accent)' : 'var(--walk)'} />;
  return (
    <svg role="img" aria-label={t('Interval strip: warm-up, rounds, cool-down')} viewBox="0 0 326 44" style={{ width: '100%', margin: '14px 0 8px', overflow: 'visible' }}>
      <Cut>{box(0, 300, false, 'w')}{rounds.map((s) => box(s, up, true, `u${s}`))}{down > 0 && rounds.map((s) => box(s + up, down, false, `d${s}`))}{box(total - 300, 300, false, 'c')}</Cut>
    </svg>
  );
};

/** What the session of a day is called. */
export const sessionName = (state: HorizonState, today: DateKey, slot: SlotView['slot']) => (slot.zone === 'VO2' ? say('Low-impact VO₂') : slot.id !== 'day3' || !weekFor(weekOf(state, today), slot).long ? t('Walk / Jog') : raceStage(state, today) === 'race' ? raceName() : t('Long run'));
export type SlotView = ReturnType<typeof weekView>['slots'][number];
/** One session of the week: how to do it, or how it went. */
const RunCard = ({ view: { slot, log }, next, onLog, onSpeeds }: { view: SlotView; next: boolean; onLog: () => void; onSpeeds: (on: RunOn) => void }) => {
  const { state, today } = useHorizon();
  const now = weekday(today) === slot.weekday;
  const day = now ? t('Today') : say(slot.day);
  const plan = weekFor(weekOf(state, today), slot);
  const on = runOn(state, slot);
  const long = slot.id === 'day3' && plan.long;
  const hard = slot.zone === 'VO2';
  const race = long && raceStage(state, today) === 'race';
  const pace = guideFor(state, plan, 'Z2');
  return (
    <Card tone={log ? 'green' : 'orange'} className="run-next">
      <svg className="runner" aria-hidden="true" viewBox="62 50 104 112"><Runner /></svg>
      <b>{log ? t('{day}, done', { day }) : next && !now ? t('Up next, {day}', { day }) : day}</b>
      <h2>{hard ? <>{t('Low-impact VO')}<sub style={{ fontSize: '.55em' }}>2</sub></> : race ? raceName() : long ? t('Long run') : t('Walk / Jog')}</h2>
      <span className="what">{hard ? `${say(on)}, ${plan.hard.minutes} min` : long ? t('{n} min, about {x} km', { n: plan.minutes, x: loose(long.km) }) : t('{n} min, {x} jogging', { n: plan.minutes, x: effortTime(plan.rounds * plan.jogSec) })}</span>
      <Strip week={plan} hard={hard} />
      <b>{hard ? hardText(plan) : roundsText(plan)}</b>
      <p className="sm" style={{ marginBottom: 14 }}>{hard ? <>{t('Push')}: {dialText(state, on, 'fast')}<br />{t('Easy|effort')}: {dialText(state, on, 'easy')}<br />{t('On the pushes, only a few words at a time.')}</> : `${t('Jog')} ${loose(pace.main.a)} km/h, ${t('Walk').toLowerCase()} ${loose(pace.warm.a)} km/h. ${t('5 min of walking before and after.')}`}</p>
      {log ? <Finished log={log} fixed /> : <div className="stack">
        <button type="button" className="link sm speeds" onClick={() => onSpeeds(on)}>{t('Change speeds')}</button>
        {streetFor(slot, state.run.week) && !race && <div className="tip"><StreetArt /><p><b>{t('Best on the street')}</b>{t('Pick a flat route and start slower than on the treadmill.')}</p></div>}
        {onFoot(on) && <Seg small label={t('Where')} options={RUN_WHERE} value={on} onPick={(on) => run(setRunOn(slot.id, on))} />}
        <div className="cols2"><Btn big className="go" onClick={() => run(startRun(slot.id))}><Icon name="play" size={18} weight={3} />{t('Start')}</Btn><Btn big onClick={onLog}>{t('Did it')}</Btn></div>
      </div>}
    </Card>
  );
};
/** Saturday: any game that moves them. It asks nothing, so it is never late and never missing. */
const PlayCard = ({ log, onLog }: { log: ReturnType<typeof weekView>['play']; onLog: (game: Play) => void }) => {
  const { today } = useHorizon();
  const day = weekday(today) === 5 ? t('Today') : say('Sat');
  return (
  <Card tone="green" className="play">
    <b>{log ? t('{day}, done', { day }) : day}</b>
    <h2>{t('Play')}</h2>
    <span className="what">{t('20 to 30 min, whichever you like')}</span>
    <div className="games">{PLAYS.map((g) => <button key={g} type="button" aria-pressed={log?.activity === g} onClick={() => onLog(g)}><ActivityPicture activity={g} /><b>{say(g)}</b></button>)}</div>
    {log && <Finished log={log} fixed />}
  </Card>
  );
};
/** The week as cards side by side, opening on the next one. */
const RunCards = ({ slots, play, next, onLog, onPlay, onSpeeds }: { slots: readonly SlotView[]; play: ReturnType<typeof weekView>['play']; next: Id | undefined; onLog: (slot: SlotView['slot']) => void; onPlay: (game: Play) => void; onSpeeds: (on: RunOn) => void }) => {
  const cards = [...slots.filter((x) => x.slot.weekday < 5), null, ...slots.filter((x) => x.slot.weekday > 5)];
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(() => Math.max(0, cards.findIndex((x) => x?.slot.id === next)));
  const first = useRef(at);
  useLayoutEffect(() => { const el = box.current; const card = el?.children[first.current] as HTMLElement | undefined; if (el && card) el.scrollLeft = card.offsetLeft - el.offsetLeft - 16; }, []);
  // A wide screen shows two or three at a time, and has arrows, since a mouse cannot swipe.
  const [seen, setSeen] = useState(1);
  const measure = () => { const el = box.current; const card = el?.firstElementChild; if (!el || !card) return; const each = card.clientWidth + 12; const fit = Math.max(1, Math.floor((el.clientWidth + 12) / each)); setSeen(fit); setAt(Math.min(cards.length - fit, Math.round(el.scrollLeft / each))); };
  useLayoutEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); });
  const slide = (way: 1 | -1) => { const el = box.current; const card = el?.firstElementChild; if (el && card) el.scrollBy({ left: way * (card.clientWidth + 12), behavior: 'smooth' }); };
  return (
    <div className="sessions">
      <div ref={box} className="swipe" role="group" tabIndex={0} aria-label={t('Sessions of this week')} onScroll={measure}>{cards.map((x) => (x ? <RunCard key={x.slot.id} view={x} next={x.slot.id === next} onLog={() => onLog(x.slot)} onSpeeds={onSpeeds} /> : <PlayCard key="play" log={play} onLog={onPlay} />))}</div>
      <div className="swipe-at">
        <button type="button" aria-label={t('Sessions before')} disabled={at === 0} onClick={() => slide(-1)}><Icon name="left" size={20} weight={2.6} /></button>
        {cards.map((x, i) => <i key={x?.slot.id ?? 'play'} aria-hidden="true" className={i >= at && i < at + seen ? 'at' : undefined} />)}
        <button type="button" aria-label={t('Sessions after')} disabled={at + seen >= cards.length} onClick={() => slide(1)}><Icon name="right" size={20} weight={2.6} /></button>
      </div>
    </div>
  );
};

const RunHome = ({ only }: { only?: Id | undefined }) => {
  const { state, today } = useHorizon();
  const [popup, setPopup] = useState<'plan' | 'past' | { speeds: RunOn } | null>(null);
  const [played, setPlayed] = useState<Play | null>(null);
  const [logging, setLogging] = useState<SlotView['slot'] | null>(null);
  const w = weekView(state, today, 0);
  const hardGoal = weekOf(state, today).hard.minutes;
  const stage = raceStage(state, today);
  const close = () => setPopup(null);
  const one = w.slots.find((x) => x.slot.id === only);
  const speeds = (on: RunOn) => setPopup({ speeds: on });
  return (
    <Page tabs={<TrainTabs at="running" />} title={t('Cardio')} flow="cardio" side={stage === 'race' ? t('Race week') : stage === 'easier' ? t('Easier week') : stage === 'hold' ? t('Holding until the race') : t('Week {n} of {m}', { n: state.run.week, m: state.run.week > FIVE_K_WEEKS ? RUN_PLAN.length : FIVE_K_WEEKS })}>
      {one ? <RunCard view={one} next={one.slot.id === w.next?.id} onLog={() => setLogging(one.slot)} onSpeeds={speeds} /> : only && <PlayCard log={w.play} onLog={setPlayed} />}
      <RaceCard />
      {!only && <RunCards slots={w.slots} play={w.play} next={w.next?.id} onLog={setLogging} onPlay={setPlayed} onSpeeds={speeds} />}
      <Card title={t('This week')} side={t('{n} of {m}', { n: w.slots.filter((x) => x.log).length, m: PLAN_SLOTS.length })}>
        <div className="goal-line"><span className="between"><b>{t('Zone 2')}</b><span>{w.easyMin} / {Z2_WEEKLY_MIN} min</span></span><Bar deep value={w.easyMin / Z2_WEEKLY_MIN} style={{ marginTop: 6 }} /></div>
        <div className="goal-line"><span className="between"><b>{t('VO₂ max')}</b><span>{w.hardMin} / {hardGoal} min</span></span><Bar deep value={w.hardMin / hardGoal} style={{ marginTop: 6 }} /></div>
      </Card>
      <div className="cols2"><Btn big onClick={() => setPopup('plan')}>{t('The plan')}</Btn><Btn big onClick={() => setPopup('past')}>{t('Past runs')}</Btn></div>
      {logging && <RunLogPopup slot={logging} onClose={() => setLogging(null)} />}
      {played && <PlayPopup game={played} onClose={() => setPlayed(null)} />}
      {popup && typeof popup === 'object' && <SpeedsPopup on={popup.speeds} onClose={close} />}
      {popup === 'plan' && <PlanPopup onClose={close} />}
      {popup === 'past' && <PastRunsPopup onClose={close} />}
    </Page>
  );
};
/** The next run and the week around it, or the guided clock while a run is on. */
const StreetArt = () => (
  <svg aria-hidden="true" viewBox="0 0 64 64" width="64" height="64">
    <rect width="64" height="64" rx="16" fill="#8FD0EE" /><circle cx="49" cy="15" r="7" fill="#FFD24D" />
    <path d="M0 40Q20 28 38 36T64 34V48Q64 64 48 64H16Q0 64 0 48Z" fill="#5DB37E" /><path d="M24 64L33 37H37L52 64Z" fill="#45459C" /><path d="M35 41V46M36.5 50V58" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M14 44V32" stroke="#8A5A3C" strokeWidth="4" strokeLinecap="round" /><circle cx="14" cy="25" r="10" fill="#2C8049" />
  </svg>
);
/** `only` is the session picked in the list of a computer, or 'play'. */
export const Running = ({ only }: { only?: Id }) => {
  const { state } = useHorizon();
  return state.live ? <RunNow live={state.live} /> : <RunHome only={only} />;
};
