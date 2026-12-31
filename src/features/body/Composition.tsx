import { loose, num, say, t } from '@/i18n';
import { useState } from 'react';
import { logAssessment, removeAssessment } from '@/domain/actions';
import { assessmentsOf, readingsOf, type DatedAssessment, type ShownReading } from '@/domain/body';
import { dateSeen, type DateKey } from '@/domain/dates';
import type { Method } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Card, Seg } from '@/ui/kit';
import { Menu } from '@/ui/Menu';
import { AssessmentPopup } from './AssessmentPopup';
import { BodyBar } from './BodyBar';
import { BodyShiftNote } from './BodyShiftNote';
import { Change } from './Change';
import { goalsFrom } from './goals';
import { AddResult } from './ReadFiles';
import { ReadingPopup } from './ReadingPopup';

/** What the body is made of, by one method. With `onMethod` it has a menu to change to the other. */
export const Composition = ({ method, onMethod }: { method: Method; onMethod?: (method: Method) => void }) => {
  const { state, today } = useHorizon();
  /** The last assessment removed, kept while this page is open. */
  const [gone, setGone] = useState<DatedAssessment | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [popup, setPopup] = useState<'assessment' | 'edit' | null>(null);
  const [report, setReport] = useState<DateKey | null>(null);
  const [readingOf, setReadingOf] = useState<ShownReading | null>(null);
  const goal = state.profile.goalKg;
  const list = assessmentsOf(state, method);
  /** The report on the card: the newest, or an older one picked by its date. Changes count from the one before it. */
  const upTo = list.slice(0, (list.findIndex((d) => d.date === report) + 1) || undefined);
  const a = upTo.at(-1);
  const earlier = a && upTo.findLast((d) => d.date < a.date);
  const { aim, ...both } = goalsFrom(list[0], goal);
  const extra = readingsOf(upTo);
  return (
    <>
      <Card>
        <h2 style={{ marginBottom: 10 }}>{onMethod ? t('Composition') : say(method)}</h2>
        {onMethod && <Seg label={t('Method')} options={['Skinfold', 'BIA'] as const} value={method} onPick={(x) => { onMethod(x); setReport(null); }} />}
        <div>
        <div className="row" style={{ marginTop: 12 }}><span className="muted grow">{!a ? t('No assessment yet') : `${list.length > 1 ? '' : `${dateSeen(a.date, today)} · `}${method === 'Skinfold' ? t('7-site') : t('bioimpedance')}`}</span>
          {a && <button type="button" className="icon-btn" aria-label={t('Edit assessment')} onClick={() => setPopup('edit')}><Icon name="pen" size={20} /></button>}
          {a && list.length > 1 && <Menu label={t('Assessment from')} options={list.map((d) => ({ value: d.date, label: dateSeen(d.date, today) })).reverse()} value={a.date} onPick={setReport} />}</div>
        {gone && <div className="line"><span className="grow"><span className="name">{t('Assessment removed')}</span><span className="sub">{`${dateSeen(gone.date, today)} · ${say(gone.method)}`}</span></span><Btn onClick={() => { const { date, fatKg: _fat, leanKg: _lean, ...kept } = gone; run(logAssessment(kept, date)); setGone(null); }}>{t('Undo')}</Btn></div>}
        {a && <>
          <BodyBar fatPct={a.fatPct} weightKg={a.fatKg + a.leanKg} muscleKg={a.muscleKg}>
            {aim && <svg className="goal-flag" aria-hidden="true" width="20" height="70" viewBox="0 0 20 70" style={{ position: 'absolute', top: -24, left: `${aim.fatPct}%`, overflow: 'visible' }}><path d="M-1.5 0L17 8 1.5 15V70H-1.5Z" /></svg>}
          </BodyBar>
          {earlier && <BodyShiftNote now={a} before={earlier} today={today} />}
          <div className="measures" style={{ marginTop: 8 }}>
            <div className="line"><span className="grow"><b className="name">{t('Body fat')}</b>{both.fat && <span className="sm muted">{t('Goal {x}', { x: both.fat })}</span>}</span><b className="nowrap">{num(a.fatPct, 1)}% · {num(a.fatKg, 1)} kg</b></div>
            <div className="line"><span className="grow"><b className="name">{t('Lean mass')}</b>{both.lean && <span className="sm muted">{t('Goal {x}', { x: both.lean })}</span>}</span><b className="nowrap">{num(100 - a.fatPct, 1)}% · {num(a.leanKg, 1)} kg</b></div>
            {a.muscleKg && <div className="line"><span className="grow"><b className="name">{t('Skeletal muscle')}</b><span className="sm muted">{t('Part of lean. The rest is organs, bones and fluids')}</span></span><b className="nowrap">{num((a.muscleKg / (a.fatKg + a.leanKg)) * 100, 1)}% · {num(a.muscleKg, 1)} kg</b></div>}
          </div>
          {aim && <p className="sm muted">{t('Goals for {n} kg, if a quarter of the weight you lose is lean.', { n: loose(goal) })}</p>}
          {extra.length > 0 && <div className="readings">{extra.map((r) => <button key={r.name} type="button" onClick={() => setReadingOf(r)}><span className="sm">{say(r.name, 'reading')}</span><b>{num(r.value, r.digits)}{r.unit}</b>{r.before !== undefined && <Change now={r.value} before={r.before} digits={r.digits} />}</button>)}</div>}</>}
        </div>
        <AddResult onFiles={(list) => { setFiles(list); setPopup('assessment'); }} onType={() => setPopup('assessment')} />
      </Card>
      {readingOf && a && <ReadingPopup reading={readingOf} date={a.date} today={today} onClose={() => setReadingOf(null)} />}
      {popup === 'edit' && a && <AssessmentPopup start={method} files={[]} edit={a} onRemove={() => { run(removeAssessment(a.method, a.date)); setGone(a); setReport(null); setPopup(null); }} onClose={() => { setPopup(null); setReport(null); }} />}
      {popup === 'assessment' && <AssessmentPopup start={method} files={files} onClose={() => { setFiles([]); setPopup(null); setReport(null); }} />}
    </>
  );
};
