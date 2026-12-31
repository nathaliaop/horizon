import { loose, say, t } from '@/i18n';
import { useState } from 'react';
import * as act from '@/domain/actions';
import { repsOf, SPLITS, splitOf, type Exercise, restOn } from '@/domain/catalog/workouts';
import { stopwatch, weekday } from '@/domain/dates';
import { doneSets, lastSession, plannedSets } from '@/domain/day';
import { elapsedMs } from '@/domain/stopwatches';
import type { SetLog } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import { useClock, useNow } from '@/state/time';
import { useWide } from '@/state/wide';
import { Cut } from '@/ui/art/shapes';
import { Icon } from '@/ui/icons';
import { Btn, Fact, Seg, Tile } from '@/ui/kit';
import { Page, TrainTabs } from '@/ui/Page';
import { ExercisePopup } from './ExercisePopup';
import { SessionTimePopup } from './SessionTimePopup';
import { restTimer } from './rest';

/** The real time of day, so they know how late it is without leaving the page. */
const WallClock = () => {
  const now = useClock();
  const minute = now.getMinutes() * 6;
  const hour = (now.getHours() % 12) * 30 + minute / 12;
  return (
    <><Cut><circle cx="292" cy="70" r="54" fill="#45459C" /></Cut><Cut><circle cx="292" cy="70" r="43" fill="#fff" /></Cut>
      <g stroke="#2A2A66" strokeLinecap="round" transform="translate(292 70)">
        {[0, 90, 180, 270].map((d) => <path key={d} d="M0 -37V-33" strokeWidth="4" opacity=".45" transform={`rotate(${d})`} />)}
        <path className="hour" d="M0 0V-17" strokeWidth="7" transform={`rotate(${hour})`} /><path className="minute" d="M0 0V-29" strokeWidth="4.5" transform={`rotate(${minute})`} />
      </g></>
  );
};

/** One card per turn. Two exercises done in alternation share a card, joined by a line. */
const GroupCard = ({ group, doneOf, lastOf, onOpen }: { group: readonly Exercise[]; doneOf: (id: string) => number; lastOf: (id: string) => string | null; onOpen: () => void }) => (
  <section className="card fold">
    <h2><button type="button" className="pair" aria-label={group.map((ex) => `${say(ex.name)}, ${t('{n} of {m}', { n: doneOf(ex.id), m: ex.sets })}`).join('. ')} onClick={onOpen}>
      {group.map((ex, i) => (
        <span key={ex.id} className="row">
          {group.length > 1 && <em className="ab">{'AB'[i]}</em>}
          <span className="grow">{say(ex.name)}<span className="sm muted">{ex.sets} × {repsOf(ex)}{` · ${lastOf(ex.id) ? t('Last time {x}|short', { x: lastOf(ex.id) ?? '' }) : `${loose(ex.kg)} kg`}`}</span></span>
          <span className="dots" aria-hidden="true">{Array.from({ length: ex.sets }, (_, n) => <i key={n} className={n < doneOf(ex.id) ? 'on' : ''} />)}</span>
        </span>))}
    </button></h2>
  </section>
);

export const Strength = () => {
  const { state, today } = useHorizon();
  const { split } = state;
  const wide = useWide();
  const plan = splitOf(split);
  const session = act.openSession(state, split, today);
  const before = lastSession(state, split, today)?.session;
  const now = useNow(session.clock.startedAt !== null);
  const done = doneSets(session);
  const planned = plannedSets(split);
  const secs = Math.floor(elapsedMs(session.clock, now) / 1000);
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [fixing, setFixing] = useState(false);
  const setsOf = (id: string) => session.sets[id] ?? [];
  const lastOf = (id: string) => { const old = before?.sets[id]?.[0]; return old ? `${loose(old.kg)} kg × ${old.reps}` : null; };
  const groups = plan.groups.map((g) => g.filter((ex) => ex !== undefined));
  const doneOf = (id: string) => setsOf(id).filter((x) => x.done).length;
  const opened = openAt === null ? undefined : groups[openAt];
  const nextAt = groups.findIndex((g, i) => i !== openAt && g.some((ex) => setsOf(ex.id).some((x) => !x.done)));
  const running = session.clock.startedAt !== null;
  const toggleSession = () => run(act.toggleClock(split));
  const edit = (ex: Exercise, n: number, part: Partial<SetLog>) => {
    run(act.editSet(split, ex.id, n, part));
    const rest = state.restSec || restOn(weekday(today), split);
    if (part.done) { if (state.autoRest && done + 1 < planned) restTimer.start(rest); else restTimer.reset(rest); }
    // The last set of a card moves on to the next one, with the rest already counting.
    const left = opened?.reduce((sum, x) => sum + setsOf(x.id).filter((s, i) => !(x === ex && i === n ? part.done ?? s.done : s.done)).length, 0);
    if (part.done && left === 0 && nextAt >= 0) setOpenAt(nextAt);
  };
  /* On a computer the list beside it chooses the workout. */
  const which = <Seg label={t('Workout')} small options={SPLITS.map((s) => ({ value: s.id, label: s.short }))} value={split} onPick={(id) => run(act.pickSplit(id))} />;
  return (
    <Page tabs={<TrainTabs at="strength" />} title={say(plan.name)} side={say(plan.focus)}>
      <Tile tone="yellow" cover={{ onClick: toggleSession }} height={wide ? 128 : 140} box="0 0 358 140" fit="xMaxYMid meet" art={<WallClock />}>
        <Fact label={t('Session')} value={stopwatch(secs)} size={36} />
        <span className="foot row" style={{ gap: 8 }}><Btn aria-label={t(running ? 'Session {x}, finish' : secs ? 'Session {x}, resume' : 'Session {x}, start', { x: stopwatch(secs) })} onClick={toggleSession}><Icon name={running ? 'check' : 'play'} size={18} weight={3} />{running ? t('Finish') : secs ? t('Resume') : t('Start')}</Btn>
          {secs > 0 && <Btn square aria-label={t('Fix the time')} title={t('Fix the time')} onClick={() => setFixing(true)}><Icon name="pen" size={20} /></Btn>}</span>
      </Tile>
      {!wide && which}
      {groups.map((g, i) => <GroupCard key={g[0]?.id} group={g} doneOf={doneOf} lastOf={lastOf} onOpen={() => setOpenAt(i)} />)}
      {fixing && <SessionTimePopup split={split} session={session} seconds={secs} onClose={() => setFixing(false)} />}
      {opened && <ExercisePopup key={openAt} group={opened} setsOf={setsOf} lastOf={lastOf} next={groups[nextAt]?.[0] ?? null} onEdit={edit} onNext={() => setOpenAt(nextAt)} onClose={() => setOpenAt(null)} />}
    </Page>
  );
};
