import { num, say, t } from '@/i18n';
import { useState } from 'react';
import { logPast, openSession, removeCardio, tickExercises } from '@/domain/actions';
import { splitOf } from '@/domain/catalog/workouts';
import { doneSets, sessionsOf, setsOf } from '@/domain/day';
import type { Activity, CardioLog, SplitId } from '@/domain/types';
import { useDay } from '@/state/day';
import { ActivityPicture } from '@/ui/art/people';
import { Icon } from '@/ui/icons';
import { Btn, Card, CheckLine, Popup, Seg, StepTile } from '@/ui/kit';

type Close = { onClose: () => void };
const SPLIT_IDS: readonly SplitId[] = ['upper', 'lower'];
const KINDS: readonly Activity[] = ['Walk / Jog', 'Run', 'Incline walk', 'Stairs', 'Bike', 'Elliptical'];

/** Ticks exercises done and forgotten, with the weights of the time before. */
const WorkoutPopup = ({ split, onClose }: Close & { split: SplitId }) => {
  const { state, on, run } = useDay();
  const session = openSession(state, split, on);
  const plan = splitOf(split);
  const done = (id: string) => (session.sets[id] ?? []).filter((x) => x.done).length;
  const all = plan.exercises.every((e) => done(e.id) === (session.sets[e.id] ?? []).length);
  return (
    <Popup title={say(plan.name)} label={say(plan.name)} onClose={onClose}>
      <Card>{plan.exercises.map((e) => {
        const sets = session.sets[e.id] ?? [];
        const [one] = sets;
        const full = done(e.id) === sets.length;
        return <CheckLine key={e.id} name={say(e.name)} sub={`${t('{n} of {m} sets', { n: done(e.id), m: sets.length })}${one ? ` · ${num(one.kg, 1)} kg × ${one.reps}` : ''}`} on={full} onToggle={() => run(tickExercises(split, [e.id], !full))} />;
      })}</Card>
      <Btn kind="main" big onClick={() => run(tickExercises(split, plan.exercises.map((e) => e.id), !all))}>{all ? t('Untick all') : t('Tick all')}</Btn>
    </Popup>
  );
};
const CardioPopup = ({ onClose }: Close) => {
  const { run } = useDay();
  const [activity, setActivity] = useState<Activity>('Walk / Jog');
  const [minutes, setMinutes] = useState(25);
  const [zone, setZone] = useState<'Z2' | 'VO2'>('Z2');
  return (
    <Popup title={t('Cardio')} label={t('Cardio')} onClose={onClose}>
      <Card tone="green" className="played"><ActivityPicture activity={activity} /></Card>
      <div className="chips" role="group" aria-label={t('What did you do?')}>{KINDS.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === activity} onClick={() => setActivity(k)}>{say(k)}</button>)}</div>
      <Seg label={t('Effort')} options={[{ value: 'Z2', label: say('Easy', 'effort') }, { value: 'VO2', label: say('Hard', 'effort') }]} value={zone} onPick={setZone} />
      <StepTile tone="yellow" label={t('Time')} value={String(minutes)} unit="min" onLess={() => setMinutes(Math.max(1, minutes - 1))} onMore={() => setMinutes(Math.min(300, minutes + 1))} />
      <Btn kind="main" big onClick={() => { run(logPast(activity, zone, minutes)); onClose(); }}>{t('Save')}</Btn>
    </Popup>
  );
};
export const cardioSaid = (c: CardioLog) => [c.minutes > 0 && `${c.minutes} min`, c.km && `${num(c.km, 1)} km`, c.bpm && `${c.bpm} bpm`, say(c.effort, 'effort').toLowerCase()].filter(Boolean).join(' · ');
const LogPopup = ({ log, onClose }: Close & { log: CardioLog }) => {
  const { on, run } = useDay();
  return (
    <Popup title={say(log.title)} label={say(log.title)} onClose={onClose}>
      <Card tone="green" className="played"><ActivityPicture activity={log.activity} /></Card>
      <p style={{ margin: '0 4px' }}>{cardioSaid(log)}</p>
      <Btn big onClick={() => { run(removeCardio(on, log.id)); onClose(); }}><Icon name="trash" size={20} />{t('Remove')}</Btn>
    </Popup>
  );
};

export const Training = () => {
  const { day } = useDay();
  const [open, setOpen] = useState<'add' | 'cardio' | SplitId | CardioLog | null>(null);
  const close = () => setOpen(null);
  const lifted = sessionsOf(day).filter(([, x]) => doneSets(x) > 0);
  return (
    <section className="card">
      <div className="row"><h2 className="grow">{t('Training')}</h2><Btn square aria-label={t('Add training')} onClick={() => setOpen('add')}><Icon name="plus" size={20} weight={2.6} /></Btn></div>
      {lifted.map(([id, x]) => <button key={id} type="button" className="line" onClick={() => setOpen(id)}><span className="grow"><span className="name">{say(splitOf(id).name)}</span><span className="sub">{t('{n} of {m} sets', { n: doneSets(x), m: setsOf(x).length })}</span></span><Icon name="right" size={18} /></button>)}
      {day.cardio.map((c) => <button key={c.id} type="button" className="line" onClick={() => setOpen(c)}><span className="grow"><span className="name">{say(c.title)}</span><span className="sub">{cardioSaid(c)}</span></span><Icon name="right" size={18} /></button>)}
      {open === 'add' && <Popup title={t('Add training')} label={t('Add training')} onClose={close}>
        <Card>{[...SPLIT_IDS.map((id) => ({ id, name: say(splitOf(id).name) })), { id: 'cardio' as const, name: t('Cardio') }].map((x) => <button key={x.id} type="button" className="line" onClick={() => setOpen(x.id)}><span className="grow name">{x.name}</span><Icon name="right" size={18} /></button>)}</Card>
      </Popup>}
      {(open === 'upper' || open === 'lower') && <WorkoutPopup split={open} onClose={close} />}
      {open === 'cardio' && <CardioPopup onClose={close} />}
      {open !== null && typeof open === 'object' && <LogPopup log={open} onClose={close} />}
    </section>
  );
};
