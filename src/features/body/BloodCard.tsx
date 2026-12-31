import { say, t } from '@/i18n';
import { useState } from 'react';
import { logBlood } from '@/domain/actions';
import { bloodGroups, bloodMain, bloodOutside, bloodRows, bloodShift, type BloodRow, type BloodTest } from '@/domain/blood';
import { dateSeen, type DateKey } from '@/domain/dates';
import { run, useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Card } from '@/ui/kit';
import { Menu } from '@/ui/Menu';
import { BloodPopup } from './BloodPopup';
import { BloodGroupPopup, BloodLine, BloodResultPopup } from './BloodResult';
import { AddResult } from './ReadFiles';

/** So many names fit in the sentence. */
const NAMED = 4;
/** What is outside its range first, then an overview by group and the main results, each beside the one before. A tap says what it is; what it means for them is for the doctor. */
export const BloodCard = () => {
  const { state, today } = useHorizon();
  const [popup, setPopup] = useState<'add' | 'edit' | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [picked, setPicked] = useState<DateKey | null>(null);
  /** The last one removed, kept while this page is open. */
  const [gone, setGone] = useState<BloodTest | null>(null);
  const upTo = state.bloods.slice(0, (state.bloods.findIndex((b) => b.date === picked) + 1) || undefined);
  const test = upTo.at(-1);
  const rows = bloodRows(upTo);
  const shift = bloodShift(rows.filter((r) => r.on === test?.date));
  const names = (list: readonly string[]) => list.slice(0, NAMED).map((x) => say(x)).join(', ') + (list.length > NAMED ? ` ${t('and {n} more', { n: list.length - NAMED })}` : '');
  const [group, setGroup] = useState<string | null>(null);
  const [about, setAbout] = useState<BloodRow | null>(null);
  const main = bloodMain(rows);
  const out = bloodOutside(rows);
  const groups = main.length + out.length < rows.length ? bloodGroups(rows) : [];
  const ranged = rows.filter((r) => r.range);
  const close = () => { setPopup(null); setFiles([]); setPicked(null); };
  const said = [shift.up.length && t('Went up: {x}.', { x: names(shift.up) }), shift.down.length && t('Went down: {x}.', { x: names(shift.down) }), shift.same.length && t('About the same: {x}.', { x: names(shift.same) })].filter(Boolean).join(' ');
  return (
    <Card>
      <div className="row"><h2 className="grow">{t('Blood test')}</h2>
        {test && state.bloods.length === 1 && <span className="muted">{dateSeen(test.date, today)}</span>}
        {test && <button type="button" className="icon-btn" aria-label={t('Edit blood test')} onClick={() => setPopup('edit')}><Icon name="pen" size={20} /></button>}
        {test && state.bloods.length > 1 && <Menu label={t('Blood test from')} options={state.bloods.map((b) => ({ value: b.date, label: dateSeen(b.date, today) })).reverse()} value={test.date} onPick={setPicked} />}</div>
      {!test && <p style={{ marginTop: 10 }}>{t('Upload the results, to compare one test with the next.')}</p>}
      {gone && <div className="line"><span className="grow"><span className="name">{t('Blood test removed')}</span><span className="sub">{dateSeen(gone.date, today)}</span></span><Btn onClick={() => { run(logBlood(gone)); setGone(null); }}>{t('Undo')}</Btn></div>}
      <div className="blood-cols"><div>
      {ranged.length > 0 && !out.length && <p style={{ margin: '14px 0 0' }}><b>{t('{n} of {m} inside your lab’s range.', { n: ranged.length, m: ranged.length })}</b></p>}
      {out.length > 0 && <div className="blood-out"><h3>{t('{n} of {m} outside your lab’s range', { n: out.length, m: ranged.length })}</h3>
        <div className="measures">{out.map((r) => <BloodLine key={r.id} row={r} test={test?.date} onOpen={() => setAbout(r)} />)}</div></div>}
      {groups.length > 0 && <div className="readings">{groups.map((g) => <button key={g.name} type="button" onClick={() => setGroup(g.name)}><b>{say(g.name)}</b>{g.inside < g.ranged ? <b className="out">{t('{n} outside', { n: g.ranged - g.inside })}</b> : <span className="sm">{g.ranged ? t('All in range') : t(g.rows.length === 1 ? '1 result' : '{n} results', { n: g.rows.length })}</span>}</button>)}</div>}
      {said && <div className="body-shift"><b>{said}</b><span className="sm muted">{t('Compared with the test before. Small changes count as the same.')}</span></div>}
      </div>{main.length > 0 && <div className="measures">{groups.length > 0 && <h3 className="blood-group">{t('Main results')}</h3>}
        {main.map((r) => <BloodLine key={r.id} row={r} test={test?.date} onOpen={() => setAbout(r)} />)}</div>}</div>
      {test && !ranged.length && <p className="sm muted" style={{ margin: '10px 0 0' }}>{t('Upload the PDF again to see your lab’s ranges here.')}</p>}
      <AddResult onFiles={(list) => { setFiles(list); setPopup('add'); }} onType={() => setPopup('add')} />
      {group && <BloodGroupPopup name={group} rows={rows.filter((r) => r.group === group)} test={test?.date} onOpen={setAbout} onClose={() => setGroup(null)} />}
      {about && <BloodResultPopup row={about} today={today} onClose={() => setAbout(null)} />}
      {popup === 'add' && <BloodPopup files={files} onClose={close} />}
      {popup === 'edit' && test && <BloodPopup files={[]} edit={test} onRemove={() => { run(logBlood({ date: test.date })); setGone(test); close(); }} onClose={close} />}
    </Card>
  );
};
