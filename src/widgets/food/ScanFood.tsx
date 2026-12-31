import { say, t } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { portionOf } from '@/domain/nutrition';
import { lookupCode, type Product } from '@/ports/barcode';
import { readPhoto, watchCamera } from '@/ports/scanner';
import { Cut } from '@/ui/art/shapes';
import { Btn, Popup, Tile } from '@/ui/kit';
import { AddTo, Portion, type AddProps } from './parts';

const BARS = [0, 8, 18, 24, 34, 44, 50, 60, 68, 78, 84, 96, 104, 114, 122, 132, 138, 148, 156, 166];

/** The camera opens by itself. Where a page may not use it live, a photo of the code is read instead. */
export const ScanFood = ({ meal, onAdd, onClose }: AddProps) => {
  const [status, setStatus] = useState(t('Opening the camera…'));
  const [camera, setCamera] = useState<'on' | 'live' | 'off' | 'none'>('on');
  const [product, setProduct] = useState<Product | null>(null);
  const [grams, setGrams] = useState(100);
  const video = useRef<HTMLVideoElement>(null);
  const alive = useRef(true);
  const blocked = useRef(false);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const find = async (code: string) => {
    setCamera('off'); setStatus(t('Looking it up…'));
    const got = await lookupCode(code);
    if (!alive.current) return;
    if (got.ok) { setProduct(got.product); setGrams(got.product.portion); }
    else setStatus(got.why === 'unknown' ? t('{code} is not in the open food list yet. Try Search or AI Meal.', { code }) : t('Read {code}, but the food list cannot be reached from here. Try Search or AI Meal.', { code }));
  };
  const scan = () => { setProduct(null); setStatus(blocked.current ? '' : t('Opening the camera…')); setCamera(blocked.current ? 'none' : 'on'); };
  const snap = async (file: File | undefined) => {
    if (!file) return;
    setCamera('off'); setStatus(t('Reading the photo…'));
    const code = await readPhoto(file);
    if (!alive.current) return;
    if (code) void find(code); else setStatus(t('No barcode found in the photo. Get closer, in good light.'));
  };
  const watching = camera === 'on' || camera === 'live';
  useEffect(() => {
    if (!watching || !video.current) return;
    return watchCamera(video.current, {
      onReady: () => { setCamera('live'); setStatus(t('Point at the barcode')); },
      onCode: (code) => void find(code),
      onFail: () => { blocked.current = true; setCamera('none'); setStatus(''); },
    });
  }, [watching]);

  const macros = product && portionOf(product.per100, grams);
  return (
    <Popup title={t('Scan a barcode')} label={t('Scan a barcode')} onClose={onClose}>
      {product && macros ? <>
        <Portion name={[say(product.name), product.brand].filter(Boolean).join(', ')} macros={macros} grams={grams} onGrams={setGrams} />
        <Btn kind="soft" big onClick={scan}>{t('Scan another')}</Btn>
        <AddTo meal={meal} disabled={!grams} onClick={() => onAdd([{ name: product.name, grams, source: 'OFF', ...macros, ...(product.micros ? { micros: product.micros } : {}) }])} />
      </> : <>
        <Tile tone="night" height={watching ? 300 : 190} box="0 0 334 300" fit={watching ? 'xMidYMid slice' : 'xMidYMid meet'} art={<>
          <Cut><rect x="58" y="88" width="218" height="112" rx="14" fill="#fff" /></Cut><path d={BARS.map((x, i) => `M${82 + x} 106V${i % 5 ? 172 : 182}`).join('')} stroke="#2C2154" strokeWidth="4" />
          <path d="M30 74V36H68M266 36H304V74M30 214V252H68M266 252H304V214" fill="none" stroke="#FFCF5C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></>}>
          {watching && <video ref={video} muted playsInline aria-label={t('Camera')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: camera === 'live' ? 1 : 0 }} />}
        </Tile>
        <p className="center" role="status" hidden={!status}><b>{status}</b></p>
        {camera === 'off' && !blocked.current && <Btn big onClick={scan}>{t('Open the camera')}</Btn>}
        {!watching && blocked.current && <label className="btn big main" style={{ position: 'relative' }}>{t('Take a photo of the barcode')}
          <input type="file" accept="image/*" capture="environment" aria-label={t('Take a photo of the barcode')} onChange={(e) => { void snap(e.target.files?.[0]); e.target.value = ''; }} style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%' }} />
        </label>}
      </>}
    </Popup>
  );
};
