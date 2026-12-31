import { t } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { MAX_PAGES, type Answer, type Why } from '@/ports/reports';
import { Icon } from '@/ui/icons';
import { Btn, Card } from '@/ui/kit';

export const PickFiles = ({ onFiles }: { onFiles: (files: File[]) => void }) => (
  <label className="btn big fill main pick-file">
    <Icon name="cam" size={20} />{t('Upload a PDF or screenshots')}
    <input type="file" multiple accept="application/pdf,image/*" aria-label={t('Upload a PDF or screenshots')} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; onFiles(files); }} />
  </label>
);
/** What a card offers to add something to it: a file, or the numbers by hand. */
export const AddResult = ({ onFiles, onType }: { onFiles: (files: File[]) => void; onType: () => void }) => (
  <div className="add-result"><PickFiles onFiles={(files) => { if (files.length) onFiles(files); }} /><button type="button" className="link" onClick={onType}>{t('Type the numbers')}</button></div>
);
const whyNot = (why: Exclude<Why, 'nothing'>): string => {
  switch (why) {
    case 'files': return t('One of these files could not be opened. Try a screenshot of it.');
    case 'offline': return t('The internet went away while reading. Try again when it is back.');
    case 'slow': return t('It took too long. Try again with fewer files.');
    case 'failed': return t('Claude did not answer this time. Try again in a minute, or type the numbers below.');
    case 'no-ai': return t('Claude is needed to read files, and it did not answer here. You can type the numbers below.');
  }
};
export type Step = 'reading' | 'list' | 'form';
interface Props<T> {
  /** Files already picked on the Body screen: they are read as soon as this opens. */
  start: File[];
  read: (files: File[]) => Promise<Answer<T>>;
  /** Said when the files hold nothing of the kind. */
  nothing: string;
  /** The form only belongs under this once there is nothing left to wait for or to save here. */
  onStep: (step: Step) => void;
  /** One result goes into the form. Returns what to say about it. */
  onOne: (r: T) => string;
  /** Several are listed, to save together. */
  title: (n: number) => string;
  line: (r: T) => { name: string; sub: string };
  whole?: (r: T) => boolean;
  onAll: (list: T[]) => void;
}
/** Reads PDFs and pictures, and shows how that is going. */
export const ReadFiles = <T,>({ start, read, nothing, onStep, onOne, title, line, whole = () => true, onAll }: Props<T>) => {
  const [busy, setBusy] = useState(false);
  const [sec, setSec] = useState(0);
  const [note, setNote] = useState('');
  const [cut, setCut] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const [many, setMany] = useState<T[]>([]);
  const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const go = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true); setSec(0); setNote(''); setMany([]); onStep('reading');
    const ticking = setInterval(() => setSec((n) => n + 1), 1000);
    const got = await read(files);
    clearInterval(ticking); setBusy(false); onStep(got.ok && got.reports.length > 1 ? 'list' : 'form');
    setCut(got.ok && got.more);
    setMissed(got.ok ? got.missed : []);
    if (!got.ok) { setNote(got.why === 'nothing' ? nothing : whyNot(got.why)); return; }
    const [first, ...rest] = got.reports;
    if (first && !rest.length) setNote(onOne(first));
    else { setMany(got.reports); setNote(t('Check the numbers, then save them all.')); }
  };
  const ready = many.filter(whole);
  const begun = useRef(false);
  useEffect(() => { if (begun.current) return; begun.current = true; void go(start); });
  return (
    <>
      {busy ? <Card className="reading-files"><span role="status"><b className="name">{t('Reading your files…')}</b><span className="sm muted">{t('This can take a minute or two. Keep horizon open.')}</span></span><b aria-hidden="true" className="nowrap">{clock(sec)}</b></Card> : <>
      <PickFiles onFiles={(files) => void go(files)} />
      <p className="sm muted center" role="status">{note || t('Claude reads up to {n} pages or pictures and fills this in.', { n: MAX_PAGES })}{cut && ` ${t('Only the first {n} pages were read. Save these, then upload the rest.', { n: MAX_PAGES })}`}{missed.length > 0 && ` ${t('Not read: {x}. Save these, then upload the rest.', { x: missed.join(', ') })}`}</p></>}
      {many.length > 0 && <Card tone="fat" title={title(many.length)}>
        {many.map((r, i) => { const { name, sub } = line(r); return <div key={i} className="line"><span className="grow"><span className="name">{name}</span><span className="sub">{sub}</span></span><button type="button" className="icon-btn" aria-label={t('Remove {x}', { x: name })} onClick={() => setMany(many.filter((_, j) => j !== i))}><Icon name="x" size={18} /></button></div>; })}
        <Btn fill disabled={!ready.length} style={{ marginTop: 10 }} onClick={() => onAll(ready)}>{t('Save all {n}', { n: ready.length })}</Btn>
      </Card>}
    </>
  );
};
