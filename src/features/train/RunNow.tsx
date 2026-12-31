import { loose, say, t } from '@/i18n';
import { useEffect } from 'react';
import { endRun, logPlanned, skipPart, toggleRun } from '@/domain/actions';
import { lengthOf, stepAt, stepsOf, type CardioStep } from '@/domain/catalog/cardio';
import { effortTime, PLAN_SLOTS, weekFor } from '@/domain/catalog/running';
import { stopwatch } from '@/domain/dates';
import { guideFor } from '@/domain/guided';
import { doneOn, kmAt, runOn } from '@/domain/pace';
import { weekOf } from '@/domain/run';
import { elapsedMs } from '@/domain/stopwatches';
import type { LiveRun } from '@/domain/types';
import { stayAwake } from '@/ports/awake';
import { buzz } from '@/ports/notify';
import { run, useHorizon } from '@/state/store';
import { useNow } from '@/state/time';
import { Cut } from '@/ui/art/shapes';
import { Icon } from '@/ui/icons';
import { Btn, Card, Num } from '@/ui/kit';
import { Page, TrainTabs } from '@/ui/Page';
import { dialText } from './dials';

/** The screen to follow during a run: what to do now, for how long, and what comes next. */
export const RunNow = ({ live }: { live: LiveRun }) => {
  const { state } = useHorizon();
  const slot = PLAN_SLOTS.find((s) => s.id === live.slot) ?? PLAN_SLOTS[0]!;
  const running = live.watch.startedAt !== null;
  const now = useNow(running);
  const hard = slot.zone === 'VO2';
  const on = runOn(state, slot, live.week);
  const week = weekFor(weekOf(state, live.on), slot);
  const plan = guideFor(state, week, slot.zone);
  const total = lengthOf(plan);
  const skipped = live.skipped ?? 0;
  // What was really done, and how far into the plan that is once skipped parts are counted.
  const sec = Math.min(total - skipped, elapsedMs(live.watch, now) / 1000);
  const place = sec + skipped;
  const at = stepAt(plan, place);
  const index = at?.index ?? -1;
  useEffect(() => (running ? stayAwake() : undefined), [running]);
  // A buzz at every change, and a longer one at the end.
  useEffect(() => { if (running && index !== 0) buzz(index < 0 ? [200, 100, 200, 100, 200] : [200, 100, 200]); }, [running, index]);
  // The plan is through: the clock has nothing left to count.
  useEffect(() => { if (running && index < 0) run(toggleRun); }, [running, index]);
  const name = (s: CardioStep) => (s.kind === 'warm' || s.kind === 'cool' ? t('Walk') : s.kind === 'slow' ? (hard ? t('Easy|effort') : t('Walk')) : hard ? t('Push') : t('Jog'));
  const speed = (s: CardioStep) => (s.a > 0 ? `${loose(s.a)} km/h` : dialText(state, on, s.kind === 'fast' ? 'fast' : 'easy'));
  const finish = () => {
    const minutes = Math.max(1, Math.round(sec / 60));
    // The treadmill keeps the speed it is told. On the street only the watch knows.
    const km = on === 'Treadmill' ? Math.round((kmAt(plan, place) - (live.skippedKm ?? 0)) * 10) / 10 : 0;
    const save = logPlanned(slot, week, minutes, { ...doneOn(slot, on), ...(km > 0 ? { km } : {}) });
    run((s, at) => endRun(save(s, at), at));
  };
  return (
    <Page tabs={<TrainTabs at="running" />} title={t('Cardio')} side={`${t('Week {n}', { n: live.week })}, ${say(slot.day)}`}>
      <Card tone="orange" className="run-now">
        <span>{say(on)}</span>
        <b>{at ? `${name(at.step)}${at.step.round && plan.slow ? ` ${t('{n} of {m}', { n: at.step.round, m: plan.rounds })}` : ''}` : t('Run done')}</b>
        <div className="ring"><svg aria-hidden="true" viewBox="0 0 270 270"><Cut><circle cx="135" cy="135" r="126" fill="#fff" /></Cut><circle cx="135" cy="135" r="106" fill="none" stroke="#FFD9A8" strokeWidth="22" />
          {at && <circle cx="135" cy="135" r="106" fill="none" stroke="#45459C" strokeWidth="22" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={(1 - at.left / at.step.sec) * 100} transform="rotate(-90 135 135)" />}</svg>
          <span role="timer"><Num size={64} color="#2A2A66">{at ? stopwatch(at.left) : stopwatch(sec)}</Num></span></div>
        <b>{at ? speed(at.step) : t('The whole plan. Well done.')}</b>
        <span>{at?.next ? t('Then {x}, {y}', { x: name(at.next).toLowerCase(), y: `${effortTime(at.next.sec)}${at.next.a > 0 ? `, ${loose(at.next.a)} km/h` : ''}` }) : at ? t('Last one') : ''}</span>
        {at?.next && <Btn style={{ marginTop: 12 }} onClick={() => run(skipPart(at.left, (at.left / 3600) * at.step.a))}><Icon name="right" size={18} weight={3} />{t('Go to {x} now', { x: name(at.next).toLowerCase() })}</Btn>}
      </Card>
      <Card>
        <div className="strip" aria-hidden="true">{stepsOf(plan).map((s, i) => <i key={i} className={s.kind} style={{ flexGrow: s.sec, opacity: i <= index || !at ? 1 : 0.35 }} />)}</div>
        <div className="between" style={{ marginTop: 10 }}><span>{t('{x} done', { x: stopwatch(sec) })}</span><b>{t('{x} left', { x: stopwatch(total - Math.floor(place)) })}</b></div>
      </Card>
      <div className="cols2">
        {at ? <Btn big onClick={() => run(toggleRun)}><Icon name={running ? 'pause' : 'play'} size={18} weight={3} />{running ? t('Pause') : t('Continue')}</Btn> : <span />}
        <Btn big kind="main" onClick={finish}><Icon name="check" size={18} weight={3} />{t('Finish')}</Btn>
      </div>
      <button type="button" className="link" style={{ justifySelf: 'center', color: 'inherit' }} onClick={() => run(endRun)}>{t('Leave without saving')}</button>
    </Page>
  );
};
