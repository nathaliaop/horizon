import { num, say, t } from '@/i18n';
import { useState } from 'react';
import { logBlood } from '@/domain/actions';
import { BLOOD, FIRST_BLOOD, type BloodMarker, type BloodTest, type Marker, type Ranges } from '@/domain/blood';
import { dateSeen, type DateKey } from '@/domain/dates';
import { readBloods, type ReadBlood } from '@/ports/reports';
import { run, useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { DateField } from '@/ui/DateField';
import { Btn, Popup } from '@/ui/kit';
import { ReadFiles, type Step } from './ReadFiles';

type Typed = Partial<Record<BloodMarker, string>>;
/** Without separators between thousands, which would read back as decimals. */
const seen = (n: number): string => String(n).replace('.', num(0.5, 1).charAt(1));
const typed = (b: Partial<BloodTest> | undefined): Typed => Object.fromEntries(BLOOD.flatMap((m) => (b?.[m.id] === undefined ? [] : [[m.id, seen(b[m.id]!)]])));
const read = (m: Marker, s: string): number | undefined => {
  const whole = m.digits === 0 && /^\d{1,3}([.,]\d{3})+$/.test(s);
  const n = Number(whole ? s.replace(/[.,]/g, '') : s.replace(',', '.'));
  return s.trim() && Number.isFinite(n) && n > 0 && n <= m.high ? n : undefined;
};
const first = (id: BloodMarker) => FIRST_BLOOD.includes(id);

const rangesOf = (...tests: (Pick<BloodTest, 'ranges'> | undefined)[]): { ranges?: Ranges } => { const ranges = Object.assign({}, ...tests.map((x) => x?.ranges)) as Ranges; return Object.keys(ranges).length ? { ranges } : {}; };

export const BloodPopup = ({ files, edit, onRemove, onClose }: { files: File[]; /** One already kept, to be put right. */ edit?: BloodTest | undefined; onRemove?: () => void; onClose: () => void }) => {
  const { state, today } = useHorizon();
  const saved = (on: DateKey) => state.bloods.find((b) => b.date === on);
  const [step, setStep] = useState<Step>(files.length ? 'reading' : 'form');
  const [date, setDate] = useState(edit?.date ?? today);
  const [text, setText] = useState<Typed>(() => typed(edit ?? saved(today)));
  /** From the report, kept beside the numbers it came with. */
  const [ranges, setRanges] = useState<Ranges | undefined>((edit ?? saved(today))?.ranges);
  const pick = (on: DateKey) => { setDate(on); if (!edit && !Object.values(text).some(Boolean) && saved(on)) { setText(typed(saved(on))); setRanges(saved(on)?.ranges); } };
  const found = Object.fromEntries(BLOOD.flatMap((m) => { const n = read(m, text[m.id] ?? ''); return n === undefined ? [] : [[m.id, n]]; })) as Partial<Record<BloodMarker, number>>;
  /** A file that shows only a few results leaves the others of that day alone. */
  const add = ({ date: on, others: _, ...rest }: ReadBlood) => { const day = on ?? today; run(logBlood({ ...saved(day), ...rest, ...rangesOf(saved(day), rest), date: day })); };
  const count = (r: ReadBlood) => BLOOD.filter((m) => r[m.id] !== undefined).length;
  const notKept = (r: ReadBlood) => (r.others?.length ? ` ${t('Also there, but not kept here: {x}.', { x: r.others.join(', ') })}` : '');
  const shown = BLOOD.filter((m) => first(m.id) || text[m.id] !== undefined);
  const known = Object.fromEntries(Object.entries(ranges ?? {}).filter(([id]) => found[id as BloodMarker] !== undefined)) as Ranges;
  const save = () => { if (edit && edit.date !== date) run(logBlood({ date: edit.date })); run(logBlood({ ...found, ...(Object.keys(known).length ? { ranges: known } : {}), date })); onClose(); };
  const title = edit ? t('Edit blood test') : t('Log blood test');
  return (
    <Popup title={title} label={title} onClose={onClose}>
      {!edit && <ReadFiles start={files} read={(list) => readBloods(list, today)} onStep={setStep}
        nothing={t('No blood results found in these files. You can type the numbers below.')}
        onOne={(r) => { const on = r.date ?? today; setDate(on); setText(typed({ ...saved(on), ...r, date: on })); setRanges(rangesOf(saved(on), r).ranges); return (r.date ? t('Filled in from your file. Check the numbers, then save.') : t('Filled in, but the file did not show the date. Check it before you save.')) + notKept(r); }}
        whole={(r) => count(r) > 0}
        title={(n) => t('{n} blood tests', { n })}
        line={(r) => ({ name: r.date ? dateSeen(r.date, today) : t('No date, goes in today'), sub: BLOOD.flatMap((m) => (r[m.id] === undefined ? [] : [`${say(m.name)} ${seen(r[m.id]!)}`])).join(' · ') + (notKept(r) && `.${notKept(r)}`) })}
        onAll={(list) => { list.forEach(add); onClose(); }} />}
      {step === 'form' && <form className="stack" onSubmit={(e) => { e.preventDefault(); if (Object.keys(found).length) save(); }}>
        <DateField label={t('Date')} value={date} today={today} max={today} onPick={pick} />
        {shown.map((m) => <label key={m.id} className="row"><span className="grow">{say(m.name)}</span><input className="field" inputMode="decimal" autoComplete="off" style={{ width: 96 }} value={text[m.id] ?? ''} onChange={(e) => setText({ ...text, [m.id]: e.target.value.replace(/[^\d.,]/g, '').slice(0, 9) })} /><span style={{ width: 66 }}>{m.unit}</span></label>)}
        <div className="foot-bar"><div className="row">{onRemove && <button type="button" className="icon-btn" aria-label={t('Remove')} onClick={onRemove}><Icon name="trash" size={22} /></button>}<span className="grow"><Btn kind="main" big type="submit" disabled={!Object.keys(found).length}>{t('Save')}</Btn></span></div></div>
      </form>}
    </Popup>
  );
};
