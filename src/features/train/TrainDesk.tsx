import { say, t } from '@/i18n';
import { useState, type ReactNode } from 'react';
import { openSession, pickSplit } from '@/domain/actions';
import { weekFor } from '@/domain/catalog/running';
import { SPLITS, splitOf } from '@/domain/catalog/workouts';
import { doneSets, MOBILITY_COUNTS, morningPlan, outliveMoves, plannedSets, STRETCH_COUNTS, stretchMoves } from '@/domain/day';
import { weekOf, weekView } from '@/domain/run';
import type { Id } from '@/domain/types';
import { go, useRoute, type Route } from '@/state/router';
import { run, useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { WholeSection } from '@/ui/Page';
import { holdTimer } from './rest';
import { Running, sessionName } from './Running';
import { partNow, Stability, type Part } from './Stability';
import { Strength } from './Strength';

/** With a `day` the row is one line that starts with it, since the same session comes back through the week. What is done steps back. */
const Pick = ({ name, day, sub, done, on, onPick }: { name: string; day?: string; sub?: string; done: boolean; on: boolean; onPick: () => void }) => (
  <button type="button" className={done ? 'past' : undefined} aria-current={on || undefined} onClick={onPick}>
    {day && <b className="day">{day}</b>}
    <span className="grow"><b>{name}</b>{!day && <span className="sub">{sub}</span>}</span>
    {day && sub && <span className="sub">{sub}</span>}
    {done ? <span className="did" role="img" aria-label={t('session done')}><Icon name="check" size={16} weight={3.4} /></span> : <Icon name="right" size={16} weight={3} />}
  </button>
);
/** The name of a group is small and outside its box, so it never looks like something to tap. */
const Group = ({ name, children }: { name: string; children: ReactNode }) => <div><h3>{name}</h3><div className="group">{children}</div></div>;
/** Train on a computer: everything of the week in a list, and what is picked in it open beside it. No tabs, no arrows. */
export const TrainDesk = () => {
  const { state, day, today } = useHorizon();
  const route = useRoute();
  const { slots, play, next } = weekView(state, today, 0);
  const [part, setPart] = useState<Part>(() => partNow(state, day, today, holdTimer.get().tag));
  const [session, setSession] = useState<Id>(() => next?.id ?? slots[0]?.slot.id ?? 'play');
  const open = (to: Route) => { if (to !== route) go(to); };
  const runs = slots.map((x) => {
    const plan = weekFor(weekOf(state, today), x.slot);
    return { id: x.slot.id, at: x.slot.weekday, name: sessionName(state, today, x.slot), day: say(x.slot.day), sub: `${x.slot.zone === 'VO2' ? plan.hard.minutes : plan.minutes} min`, done: !!x.log };
  });
  const cardio = [...runs, { id: 'play', at: 5, name: t('Play'), day: say('Sat'), sub: '', done: !!play }].sort((a, b) => a.at - b.at);
  const list = (
    <nav className="picks" aria-label={t('Training')}>
      <Group name={say('Strength')}>{SPLITS.map(({ id }) => {
        const [sets, all] = [doneSets(openSession(state, id, today)), plannedSets(id)];
        return <Pick key={id} name={say(splitOf(id).name)} sub={sets ? t('{n} of {m} sets', { n: sets, m: all }) : say(splitOf(id).focus)} done={sets >= all} on={route === 'strength' && state.split === id} onPick={() => { run(pickSplit(id)); open('strength'); }} />;
      })}</Group>
      <Group name={t('Stability')}>
        <Pick name={t('Morning moves')} sub={t('{n} of {m}', { n: outliveMoves(day), m: morningPlan(state, today).moves })} done={outliveMoves(day) >= MOBILITY_COUNTS} on={route === 'stability' && part === 'morning'} onPick={() => { setPart('morning'); open('stability'); }} />
        <Pick name={t('Stretches')} sub={t('After strength')} done={stretchMoves(day) >= STRETCH_COUNTS} on={route === 'stability' && part === 'after'} onPick={() => { setPart('after'); open('stability'); }} />
      </Group>
      <Group name={t('Cardio')}>{cardio.map((x) => <Pick key={x.id} name={x.name} day={x.day} sub={x.sub} done={x.done} on={route === 'running' && session === x.id} onPick={() => { setSession(x.id); open('running'); }} />)}</Group>
    </nav>
  );
  return (
    <WholeSection title={say('Train')} as="desk" beside={list}>
      {route === 'stability' ? <Stability key={part} only={part} /> : route === 'running' ? <Running key={session} only={session} /> : <Strength />}
    </WholeSection>
  );
};
