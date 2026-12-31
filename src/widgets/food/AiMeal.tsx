import { say, t } from '@/i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sumMacros } from '@/domain/nutrition';
import { estimateMeal, type Estimate } from '@/ports/meals';
import { showCamera, takePhoto } from '@/ports/scanner';
import { Icon } from '@/ui/icons';
import { Cut, Leaf } from '@/ui/art/shapes';
import { Btn, Card, Num, Popup } from '@/ui/kit';
import { useDay } from '@/state/day';
import { keepPlate } from '@/state/plates';
import { AddTo, type AddProps } from './parts';

/** The camera opens by itself, a photo can also come from the gallery, and words alone work too. */
export const AiMeal = ({ meal, onAdd, onClose }: AddProps) => {
  const { on } = useDay();
  const [lost, setLost] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [camera, setCamera] = useState<'on' | 'live' | 'none'>('on');
  const video = useRef<HTMLVideoElement>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [got, setGot] = useState<Estimate | null>(null);
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const watching = camera !== 'none' && !photo;
  useEffect(() => {
    if (!watching || !video.current) return;
    return showCamera(video.current, { onReady: () => setCamera('live'), onFail: () => setCamera('none') });
  }, [watching]);
  const use = (next: Blob | null) => { setPhoto(next); setGot(null); setLost(false); };
  const snap = async () => { if (video.current) use(await takePhoto(video.current)); };
  const gallery = <input key="file" type="file" accept="image/*" aria-label={t('Plate photo, optional')} onChange={(e) => { const file = e.target.files?.[0]; if (file) use(file); e.target.value = ''; }} />;
  const total = got ? sumMacros(got.items) : null;
  const ask = async () => { setBusy(true); setGot(null); setGot(await estimateMeal(text, photo, true)); setBusy(false); };
  const wait = async () => { if (photo && await keepPlate(on, meal, photo, text, true)) onClose(); else setLost(true); };
  const add = () => { if (got) onAdd(got.items); if (photo) void keepPlate(on, meal, photo); };
  return (
    <Popup title={say('AI Meal')} label={say('AI Meal')} onClose={onClose}>
      <p style={{ margin: '0 4px' }}>{t('Use a photo, a description, or both together.')}</p>
      <div className={`tile t-coral plate${watching || photo ? ' seen' : ''}`}>
        {preview && <img src={preview} alt={t('Your plate')} />}
        {!photo && camera !== 'live' && (
          <svg className="art" aria-hidden="true" viewBox="0 0 334 176">
            <Cut><circle cx="167" cy="74" r="62" fill="#fff" /></Cut><Cut><circle cx="167" cy="74" r="46" fill="#EAF4FA" /></Cut>
            <Cut t="translate(130 44) scale(1.05)"><path d="M6 30C10 12 34 6 54 14C54 32 36 44 14 42Z" fill="#FF8A66" /></Cut><Cut><Leaf x={176} y={102} a={-20} s={0.45} fill="#5FB07A" vein="#2C8049" /><Leaf x={150} y={108} a={-150} s={0.4} fill="#2C8049" vein="#A9D67E" /></Cut>
            <Cut><path d="M64 38V64M72 38V64M80 38V64M72 64V120" fill="none" stroke="#D9405E" strokeWidth="5" strokeLinecap="round" /><path d="M262 38C274 48 274 72 262 78V120" fill="none" stroke="#D9405E" strokeWidth="6" strokeLinecap="round" /></Cut>
          </svg>)}
        {watching && <video ref={video} muted playsInline aria-label={t('Camera')} style={{ opacity: camera === 'live' ? 1 : 0 }} />}
        {/* One field for good: a photo picked while the camera is still answering must not get lost. */}
        <label className={camera === 'none' ? 'whole' : 'pic'} title={t('Gallery')}>{camera !== 'none' ? <Icon name="image" /> : photo ? t('Change photo') : t('Add a plate photo')}{gallery}</label>
        {camera === 'live' && !photo && <button type="button" className="shutter" aria-label={t('Take the photo')} onClick={() => void snap()} />}
        {camera !== 'none' && photo && <button type="button" className="btn again" onClick={() => use(null)}>{t('Take another')}</button>}
      </div>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); void ask(); }}>
        <textarea className="field area" rows={4} placeholder={photo ? t('Add details, if you like') : t('What was in it, how much, how it was cooked')} aria-label={t('Describe the meal')} value={text} onChange={(e) => { setText(e.target.value); setGot(null); }} />
        {!got?.later && <Btn type="submit" kind={got?.items.length ? 'soft' : 'main'} big disabled={busy || (!text.trim() && !photo)}>{busy ? t('Thinking…') : t('Estimate')}</Btn>}
      </form>
      {got?.later && <>
        <p className="sm" role="status" style={{ margin: '0 4px' }}>{lost ? t('This browser did not let horizon keep the file.') : t('No internet. The foods appear next time horizon is online.')}</p>
        <AddTo meal={meal} onClick={() => void wait()} />
      </>}
      {got && !got.later && !got.items.length && <Card tone="yellow"><p>{photo && !text.trim() ? t('The photo could not be read here. Describe the meal in a few words, with commas between foods.') : t('No food recognised. Try simple words with commas, like "150 g salmon, rice, salad".')}</p></Card>}
      {got && !got.later && total && got.items.length > 0 && <>
        <Card tone="green">
          <div className="between"><b>{got.by === 'ai' ? t('Estimate') : t('Estimate, from the food table')}</b><span><Num size={34}>{Math.round(total.kcal)}</Num> kcal</span></div>
          {got.items.map((x, i) => <div key={i} className="line"><span className="grow">{say(x.name)} <span className="sm">{Math.round(x.grams)} g</span></span><span>{Math.round(x.kcal)}</span><button type="button" className="icon-btn" aria-label={t('Remove {x}', { x: say(x.name) })} onClick={() => setGot({ ...got, items: got.items.filter((_, j) => j !== i) })}>×</button></div>)}
          <div className="sm" style={{ paddingTop: 8, borderTop: '1px solid var(--rule)' }}>{t('{p} g protein, {c} g carbs, {f} g fat', { p: Math.round(total.protein), c: Math.round(total.carbs), f: Math.round(total.fat) })}</div>
        </Card>
        <AddTo meal={meal} onClick={add} />
      </>}
    </Popup>
  );
};
