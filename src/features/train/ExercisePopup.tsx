import { say, t } from '@/i18n';
import { Fragment, useState } from 'react';
import { adjustable, HOW_TO } from '@/domain/catalog/howto';
import { repsOf, restOn, type Exercise } from '@/domain/catalog/workouts';
import { stopwatch, weekday } from '@/domain/dates';
import type { SetLog } from '@/domain/types';
import { useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Card, Check, Num, Popup, Seg } from '@/ui/kit';
import { Cell } from './Cell';
import { HowToTab, SetupTab } from './HowToTabs';
import { restTimer } from './rest';

interface Props {
  /** One exercise, or two done in turns. */
  group: readonly Exercise[];
  setsOf: (id: string) => readonly SetLog[];
  lastOf: (id: string) => string | null;
  next: Exercise | null;
  onEdit: (ex: Exercise, i: number, part: Partial<SetLog>) => void;
  onNext: () => void;
  onClose: () => void;
}
/** The sets of one card, round by round, with the rest countdown and the button for the next thing at the bottom, always in sight. */
export const ExercisePopup = ({ group, setsOf, lastOf, next, onEdit, onNext, onClose }: Props) => {
  const { state, today } = useHorizon();
  const rest = restTimer.use();
  const [tab, setTab] = useState<'sets' | 'how' | 'setup'>('sets');
  const [at, setAt] = useState(0);
  const pair = group.length > 1;
  const rounds = Array.from({ length: Math.max(...group.map((ex) => ex.sets)) }, (_, i) =>
    group.flatMap((ex, k) => { const s = setsOf(ex.id)[i]; return s ? [{ ex, s, i, badge: 'AB'[k] ?? '' }] : []; }));
  const up = rounds.flat().find((x) => !x.s.done);
  const ex = group[at] ?? group[0]!;
  const how = HOW_TO[ex.id];
  const title = group.map((x) => say(x.name)).join(' + ');
  const restFor = state.restSec || restOn(weekday(today), state.split);
  const resting = rest.running || rest.over;
  const setup = group.some((x) => { const h = HOW_TO[x.id]; return h && adjustable(h).length > 0; });
  const machine = group.some((x) => HOW_TO[x.id]?.machine);
  return (
    <Popup title={pair ? t('In turns') : title} label={title} onClose={onClose}>
      {how && <Seg label={title} value={tab} onPick={setTab} options={[{ value: 'sets', label: t('Sets') }, { value: 'how', label: t('How to') }, ...(setup ? [{ value: 'setup' as const, label: machine ? t('Machine') : t('Setup') }] : [])]} />}
      {pair && tab !== 'sets' && <Seg small label={t('Exercise')} value={String(at)} onPick={(v) => setAt(Number(v))} options={group.map((x, i) => ({ value: String(i), label: `${'AB'[i]} · ${say(x.name)}` }))} />}
      {how && tab === 'how' ? <HowToTab key={ex.id} ex={ex} how={how} /> : how && tab === 'setup' ? (adjustable(how).length ? <SetupTab key={ex.id} ex={ex} how={how} /> : <Card><p>{t('Nothing to adjust for this one.')}</p></Card>) : <>
      <div className="stack legend">{group.map((x, i) => (
        <div key={x.id} className="row">{pair && <em className="ab">{'AB'[i]}</em>}<span className="grow">{pair && <b>{say(x.name)}</b>}<span className="muted">{x.sets} × {repsOf(x)} · {t('rest {x}', { x: stopwatch(restFor) })}{!pair && lastOf(x.id) && ` · ${t('Last time {x}', { x: lastOf(x.id) ?? '' })}`}</span></span></div>))}</div>
      <Card>{rounds.map((round, r) => <Fragment key={r}>
        {pair && <b className="round">{t('Round {n}', { n: r + 1 })}</b>}
        {round.map(({ ex: x, s, i, badge }) => (
          <div key={x.id} className={`line set ${pair && up?.ex === x && up.i === i ? 'up' : ''}`}>
            {pair ? <em className="ab">{badge}</em> : <span className="muted nowrap">{t('Set {n}', { n: i + 1 })}</span>}
            <span className="row grow"><Cell value={s.kg} label={t('{x}, set {n}, kilos', { x: say(x.name), n: i + 1 })} onSet={(kg) => onEdit(x, i, { kg })} />kg</span>
            <span className="row grow"><Cell value={s.reps} label={t('{x}, set {n}, reps', { x: say(x.name), n: i + 1 })} onSet={(reps) => onEdit(x, i, { reps })} />{t('reps')}</span>
            <button type="button" className="icon-btn" aria-pressed={s.done} aria-label={t('{x}, set {n} done', { x: say(x.name), n: i + 1 })} onClick={() => onEdit(x, i, { done: !s.done })}><Check on={s.done} /></button>
          </div>))}
      </Fragment>)}</Card>
      </>}
      {(resting || tab === 'sets') && <div className="foot-bar">
        {resting ? <div className={`rest ${rest.over ? 'over' : ''}`} role={rest.over ? 'status' : 'timer'}>{rest.over ? <><Icon name="check" size={22} weight={3.2} /><span className="grow"><b>{t('Rest is over')}</b>{up && pair ? `, ${say(up.ex.name)}` : ''}</span></> : <><b className="grow">{t('Rest')}</b><Num size={30}>{stopwatch(rest.left)}</Num></>}</div>
          : !state.autoRest && up && <button type="button" className="rest" onClick={() => restTimer.start(restFor)}><Icon name="play" size={18} weight={3} /><b className="grow">{t('Rest')}</b><Num size={30}>{stopwatch(restFor)}</Num></button>}
        {tab === 'sets' && (up ? <Btn kind="main" big onClick={() => onEdit(up.ex, up.i, { done: true })}>{pair && <em className="ab">{up.badge}</em>}{t('Set {n} done', { n: up.i + 1 })}</Btn>
        : next ? <Btn kind="main" big onClick={onNext}>{t('Next: {x}', { x: say(next.name) })}</Btn>
          : <Btn kind="main" big onClick={onClose}>{t('Done')}</Btn>)}
      </div>}
    </Popup>
  );
};
