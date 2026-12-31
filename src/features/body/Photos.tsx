import { t } from '@/i18n';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { dateSeen, monthDay, toKey } from '@/domain/dates';
import { newId } from '@/domain/ids';
import { photos, type Shot, type View } from '@/ports/photos';
import { shrink } from '@/ports/pictures';
import { OWNED } from '@/ports/space';
import { syncPhotos } from '@/state/photos';
import { useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { Icon } from '@/ui/icons';
import { DateField } from '@/ui/DateField';
import { Btn, Card, Popup, Seg } from '@/ui/kit';
import { Menu } from '@/ui/Menu';
import { BodyTabs, Page } from '@/ui/Page';

const VIEWS = [{ value: 'front', label: 'Front' }, { value: 'side', label: 'Left|body' }, { value: 'right', label: 'Right|body' }, { value: 'back', label: 'Back|body' }] as const;
const Look = ({ shot }: { shot: Pick<Shot, 'blob' | 'date'> }) => {
  const url = useMemo(() => URL.createObjectURL(shot.blob), [shot.blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <img src={url} alt={t('Photo from {date}', { date: monthDay(shot.date) })} />;
};
const ShotPopup = ({ shot, today, onEdit, onRemove, onClose }: { shot: Shot; today: string; onEdit: (next: Pick<Shot, 'date' | 'view'>) => void; onRemove: () => void; onClose: () => void }) => {
  const [date, setDate] = useState(shot.date);
  const [view, setView] = useState(shot.view);
  return (
    <Popup title={dateSeen(date, today)} label={dateSeen(date, today)} onClose={onClose}>
      <div className="shot big"><Look shot={shot} /></div>
      <DateField label={t('Date')} value={date} today={today} max={today} onPick={setDate} />
      <Seg small label={t('View')} options={VIEWS.map((v) => ({ value: v.value, label: t(v.label) }))} value={view} onPick={setView} />
      <div className="row"><button type="button" className="icon-btn" aria-label={t('Remove')} onClick={onRemove}><Icon name="trash" size={22} /></button><span className="grow"><Btn kind="main" big onClick={() => { onEdit({ date, view }); onClose(); }}>{t('Save')}</Btn></span></div>
    </Popup>
  );
};
type Draft = Omit<Shot, 'at'>;
/** Pictures just picked. The day and the view are settled here, and nothing is kept before Save. */
const AddPopup = ({ start, today, onSave, onClose }: { start: Draft[]; today: string; onSave: (list: Draft[]) => void; onClose: () => void }) => {
  const [list, setList] = useState(start);
  const change = (id: string, next: Partial<Draft>) => setList(list.map((d) => (d.id === id ? { ...d, ...next } : d)));
  const title = list.length > 1 ? t('Add {n} photos', { n: list.length }) : t('Add photo');
  const views = VIEWS.map((v) => ({ value: v.value as View, label: t(v.label) }));
  return (
    <Popup title={title} label={title} onClose={onClose}>
      {list.length === 1 && list.map((d) => <Fragment key={d.id}>
        <div className="shot big"><Look shot={d} /></div>
        <DateField label={t('Date')} value={d.date} today={today} max={today} onPick={(date) => change(d.id, { date })} />
        <Seg small label={t('View')} options={views} value={d.view} onPick={(view) => change(d.id, { view })} />
      </Fragment>)}
      {list.length > 1 && list.map((d) => <div key={d.id} className="draft"><span className="shot"><Look shot={d} /></span><div className="stack">
        <DateField label={t('Date')} value={d.date} today={today} max={today} onPick={(date) => change(d.id, { date })} />
        <div className="row"><span className="grow name">{t('View')}</span><Menu label={t('View')} options={views} value={d.view} onPick={(view) => change(d.id, { view })} /></div>
      </div></div>)}
      <div className="foot-bar"><Btn kind="main" big onClick={() => onSave(list)}>{t('Save')}</Btn></div>
    </Popup>
  );
};
type Pair = readonly (string | undefined)[];
/** The same view on two days, side by side. */
const Compare = ({ shots, pair, today, onPair, onOpen }: { shots: readonly Shot[]; pair: Pair; today: string; onPair: (pair: Pair) => void; onOpen: (id: string) => void }) => {
  const left = shots.find((s) => s.id === pair[0]) ?? shots[0];
  const right = shots.find((s) => s.id === pair[1]) ?? (shots.length > 1 ? shots.at(-1) : undefined);
  return (
    <div className={right ? 'shots' : 'shots one'}>
      {(right ? [left, right] : [left]).map((shot, i) => (
        <div key={i} className="side">
          {shot ? <button type="button" className="shot" aria-label={t('Open {date}', { date: monthDay(shot.date) })} onClick={() => onOpen(shot.id)}><Look shot={shot} /></button>
            : <span className="shot empty"><svg aria-hidden="true" viewBox="0 0 120 170"><circle cx="60" cy="34" r="17" /><path d="M38 60Q60 50 82 60L94 108 84 112 78 88V170H64L60 122 56 170H42V88L36 112 26 108Z" /></svg></span>}
          {shot && shots.length > 1 ? <Menu label={i ? t('Second date') : t('First date')} options={shots.map((s) => ({ value: s.id, label: dateSeen(s.date, today) }))} value={shot.id} onPick={(id) => onPair(i ? [left?.id, id] : [id, right?.id])} />
            : <span className="sm muted center">{shot ? dateSeen(shot.date, today) : t('Nothing here yet')}</span>}
        </div>
      ))}
    </div>
  );
};
/** One side of the body at a time on a phone. A computer has room for the four. */
export const PhotosCard = () => {
  const { today } = useHorizon();
  const wide = useWide();
  const [all, setAll] = useState<Shot[]>([]);
  const [view, setView] = useState<View>('front');
  const [pairs, setPairs] = useState<Partial<Record<View, Pair>>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  /** The last one removed, kept while this page is open. */
  const [gone, setGone] = useState<Shot | null>(null);
  const lost = () => setNote(t('This browser did not let horizon keep the file.'));
  const load = () => photos.all().then(setAll, lost);
  /** Shows what is here at once, and again when the cloud has answered. */
  const refresh = async () => { await load(); await syncPhotos(); if (OWNED) await load(); };
  useEffect(() => { void refresh(); }, []);
  const shots = all.filter((s) => s.view === view);
  const opened = all.find((s) => s.id === open);
  /** Opens the files picked, to say when each was taken. The file's own date is only a first guess. */
  const pick = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true); setNote('');
    const found: Draft[] = [];
    for (const [i, file] of files.entries()) {
      if (files.length > 1) setNote(t('Opening {i} of {n}…', { i: i + 1, n: files.length }));
      const blob = await shrink(file, 1400).catch(() => null);
      const taken = toKey(new Date(file.lastModified));
      if (blob) found.push({ id: newId(), date: taken < today ? taken : today, view, blob });
    }
    const wrong = files.length - found.length;
    setNote(!wrong ? '' : files.length > 1 ? t('{n} of {m} could not be opened.', { n: wrong, m: files.length }) : t('This file could not be opened.'));
    setBusy(false); setDrafts(found);
  };
  const save = async (list: Draft[]) => {
    setDrafts([]);
    try { for (const d of list) await photos.save(d); } catch { lost(); }
    if (!list.some((d) => d.view === view)) setView(list[0]?.view ?? view);
    setPairs({});
    void refresh();
  };
  const remove = (shot: Shot) => { setOpen(null); void photos.remove(shot.id).then(() => { setGone(shot); return refresh(); }).catch(lost); };
  // The cloud never takes a removed name again, so it comes back as a new one.
  const undo = ({ date, view: was, blob }: Shot) => { setGone(null); setView(was); setPairs({}); void photos.save({ id: newId(), date, view: was, blob }).then(refresh).catch(lost); };
  const seen = wide ? all : shots;
  const kept = OWNED && seen.length > 0 && seen.every((s) => s.at);
  const of = (v: View) => all.filter((s) => s.view === v);
  const compare = (v: View) => <Compare shots={of(v)} pair={pairs[v] ?? []} today={today} onPair={(pair) => setPairs({ ...pairs, [v]: pair })} onOpen={setOpen} />;
  const add = (
    <label className="btn big fill main pick-file" aria-disabled={busy}><Icon name="cam" size={20} />{t('Add photos')}
      <input type="file" multiple disabled={busy} accept="image/*" aria-label={t('Add photos')} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; void pick(files); }} />
    </label>
  );
  return (
    <>
      <Card className="progress" title={t('Progress')} side={kept ? undefined : wide ? t('only on this computer') : t('only on this phone')}>
        {wide ? <div className={VIEWS.some((v) => of(v.value).length > 1) ? 'views pairs' : 'views'}>{VIEWS.map((v) => <div key={v.value} role="group" aria-label={t(v.label)}><b>{t(v.label)}</b>{compare(v.value)}</div>)}</div> : <>
          <Seg small label={t('View')} options={VIEWS.map((v) => ({ value: v.value, label: t(v.label) }))} value={view} onPick={(v) => { setView(v); setPairs({}); setNote(''); }} />
          {compare(view)}
          {shots.length === 1 && <p className="sm muted center" style={{ marginBottom: 12 }}>{t('Your next one shows beside it, to compare.')}</p>}
        </>}
        {add}
        {gone && <div className="line"><span className="grow"><span className="name">{t('Photo removed')}</span><span className="sub">{monthDay(gone.date)}</span></span><Btn onClick={() => undo(gone)}>{t('Undo')}</Btn></div>}
        {!wide && shots.length > 2 && <div className="all-shots">{shots.map((s) => <button key={s.id} type="button" aria-label={`${t('Open {date}', { date: dateSeen(s.date, today) })}, ${shots.indexOf(s) + 1}`} onClick={() => setOpen(s.id)}><span className="shot"><Look shot={s} /></span><span className="sm muted">{dateSeen(s.date, today)}</span></button>)}</div>}
        <p className="sm muted" role="status" style={{ marginTop: 10 }}>{note || t('Same place, same light, once a month.')} {OWNED ? t('The email backup does not include these.') : t('The backup does not include these.')}</p>
      </Card>
      {drafts.length > 0 && <AddPopup start={drafts} today={today} onSave={(list) => void save(list)} onClose={() => setDrafts([])} />}
      {opened && <ShotPopup shot={opened} today={today} onEdit={(next) => { void photos.edit(opened.id, next).then(refresh, lost); }} onRemove={() => remove(opened)} onClose={() => setOpen(null)} />}
    </>
  );
};
export const Photos = () => <Page title={t('Body')} tabs={<BodyTabs at="photos" />}><PhotosCard /></Page>;
