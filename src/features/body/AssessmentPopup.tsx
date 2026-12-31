import { loose, num, say, t } from '@/i18n';
import { useState } from 'react';
import { logAssessment, removeAssessment, setProfile } from '@/domain/actions';
import { ageOn, fatFromFolds, FOLDS, readKg, weighIns, type DatedAssessment } from '@/domain/body';
import type { Method, Readings } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import type { Step } from './ReadFiles';
import { ReportFiles } from './ReportFiles';
import { BodyBar } from './BodyBar';
import { DateField } from '@/ui/DateField';
import { Icon } from '@/ui/icons';
import { Btn, Card, Fact, Num, Popup, Seg, Tile, type Tone } from '@/ui/kit';

const r1 = (n: number) => Math.round(n * 10) / 10;
const within = (text: string, low: number, high: number): number | null => {
  const n = Number(text.replace(',', '.'));
  return text.trim() !== '' && n >= low && n <= high ? r1(n) : null;
};
const Typed = ({ tone, label, unit, text, onText }: { tone: Tone; label: string; unit: string; text: string; onText: (text: string) => void }) => (
  <Tile tone={tone}><label className="typed"><span className="lab">{label}</span><span><input inputMode="decimal" autoComplete="off" value={text} onFocus={(e) => e.target.select()} onChange={(e) => onText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 5))} />{unit}</span></label></Tile>
);
export const AssessmentPopup = ({ start, files, edit, onRemove, onClose }: { start: Method; files: File[]; /** One already kept, to be put right. */ edit?: DatedAssessment | undefined; onRemove?: (() => void) | undefined; onClose: () => void }) => {
  const { state, today } = useHorizon();
  const [step, setStep] = useState<Step>(files.length ? 'reading' : 'form');
  const [date, setDate] = useState(edit?.date ?? today);
  const [method, setMethod] = useState(start);
  const kgNow = weighIns(state).at(-1)?.kg ?? null;
  const [weightText, setWeight] = useState(edit ? loose(edit.weightKg) : kgNow ? loose(kgNow) : '');
  const [fatText, setFat] = useState(edit ? loose(r1(edit.fatPct)) : '');
  const [muscleText, setMuscle] = useState(edit?.muscleKg ? loose(edit.muscleKg) : '');
  const [folds, setFolds] = useState<string[]>(FOLDS.map((f) => (edit?.more?.[f] ? loose(edit.more[f]) : '')));
  const [more, setMore] = useState<Readings>(edit?.more ?? {});
  const [birth, setBirth] = useState(state.profile.birth);
  const age = ageOn({ birth, age: state.profile.age }, date);
  const mm = folds.map((f) => Number(f.replace(',', '.')));
  const [printed, setPrinted] = useState<number | null>(edit?.fatPct ?? null);
  const fromFolds = method === 'Skinfold' && printed === null ? fatFromFolds(mm, age ?? 0) : null;
  // Nothing is made up: what is not typed or read stays empty, and only a whole report can be saved.
  const weight = readKg(weightText);
  const pct = fromFolds ?? within(fatText, 3, 70);
  const muscle = within(muscleText, 8, 90);
  const known = method === 'BIA' ? muscle : null;
  const fatKg = weight === null || pct === null ? null : r1((weight * pct) / 100);
  const save = () => {
    if (weight === null || pct === null) return;
    if (birth && birth !== state.profile.birth) run(setProfile({ birth }));
    if (edit) run(removeAssessment(edit.method, edit.date));
    const extra: Readings = { ...Object.fromEntries(Object.entries(more).filter(([name]) => !(FOLDS as readonly string[]).includes(name))), ...(method === 'Skinfold' ? Object.fromEntries(FOLDS.flatMap((f, i) => (mm[i]! > 0 ? [[f, mm[i]!]] : []))) : {}) };
    run(logAssessment({ method, weightKg: weight, fatPct: pct, ...(Object.keys(extra).length ? { more: extra } : {}), ...(known ? { muscleKg: known } : {}) }, date));
    onClose();
  };
  return (
    <Popup title={edit ? t('Edit assessment') : t('Log assessment')} label={edit ? t('Edit assessment') : t('Log assessment')} onClose={onClose}>
      {!edit && <ReportFiles start={files} weight={weight} onStep={setStep} onSaved={onClose} onOne={(r) => {
        setMethod(r.method); setFat(loose(r.fatPct)); setPrinted(r.fatPct); setMore(r.more ?? {}); setFolds(FOLDS.map((f) => (r.more?.[f] ? loose(r.more[f]) : '')));
        if (r.date) setDate(r.date);
        if (r.weightKg) setWeight(loose(r.weightKg));
        setMuscle(r.muscleKg ? loose(r.muscleKg) : '');
      }} />}
      {step === 'form' && <>
      <DateField label={t('Date')} value={date} today={today} max={today} onPick={setDate} />
      <Seg small label={t('Method')} options={[{ value: 'Skinfold', label: 'Skinfold, 7 sites' }, { value: 'BIA', label: 'BIA' }]} value={method} onPick={setMethod} />
      <div className="cols2">
        <Typed tone="blue" label={t('Weight')} unit="kg" text={weightText} onText={setWeight} />
        {fromFolds === null ? <Typed tone="yellow" label={t('Body fat')} unit="%" text={fatText} onText={setFat} /> : <Tile tone="yellow"><Fact label={t('Body fat')} value={num(fromFolds, 1)} unit={t('%, from folds')} size={32} /></Tile>}
      </div>
      {weight !== null && pct !== null && fatKg !== null && <Card tone="green">
        <div className="between"><span><b style={{ display: 'block' }}>{t('Fat')}</b><Num size={known ? 26 : 32}>{num(fatKg, 1)}</Num> kg</span>{known && <span><b style={{ display: 'block' }}>{t('Muscle')}</b><Num size={26}>{num(known, 1)}</Num> kg</span>}<span style={{ textAlign: 'right' }}><b style={{ display: 'block' }}>{t('Lean')}</b><Num size={known ? 26 : 32}>{num(weight - fatKg, 1)}</Num> kg</span></div>
        <BodyBar slim fatPct={pct} weightKg={weight} muscleKg={known} />
      </Card>}
      {method === 'Skinfold' ? (
        <Card tone="lilac"><b>{t('Folds, mm')}</b><p className="sm" style={{ marginBottom: 8 }}>{t('Optional. All seven and your age give the percentage.')}</p>
          <div className="cols2" style={{ gap: '8px 14px' }}>
            {FOLDS.map((f, i) => <label key={f} className="between sm" style={{ alignItems: 'center', gap: 6 }}>{say(f)}<input className="cell white" inputMode="decimal" value={folds[i]} onChange={(e) => { setPrinted(null); setFolds(folds.map((x, j) => (j === i ? e.target.value.replace(/[^\d.,]/g, '').slice(0, 4) : x))); }} /></label>)}
          </div>{!state.profile.birth && <div style={{ marginTop: 12 }}><DateField label={t('Birthdate')} value={birth} today={today} max={today} min="1920-01-01" onPick={setBirth} /></div>}</Card>
      ) : <Typed tone="lilac" label={t('Skeletal muscle, optional')} unit="kg" text={muscleText} onText={setMuscle} />}
      <p className="sm muted center">{t('Skinfold and BIA each keep their own goal, because they never quite agree.')}</p>
      <div className="row">{onRemove && <button type="button" className="icon-btn" aria-label={t('Remove')} onClick={onRemove}><Icon name="trash" size={22} /></button>}<span className="grow"><Btn kind="main" big disabled={fatKg === null} onClick={save}>{edit ? t('Save') : t('Save assessment')}</Btn></span></div>
      </>}
    </Popup>
  );
};
