import { say, t } from '@/i18n';
import { useState } from 'react';
import { logSleep } from '@/domain/actions';
import { duration } from '@/domain/dates';
import { goalNight, sleepMinutes } from '@/domain/day';
import type { Quality, Sleep } from '@/domain/types';
import { useDay } from '@/state/day';
import { Face } from '@/ui/art/people';
import { Cut, Ground, Moon, Stars } from '@/ui/art/shapes';
import { Num, TileCover } from '@/ui/kit';
import { TimePopup } from '@/ui/TimePopup';

const FACES: readonly Quality[] = ['Fair', 'Good', 'Great'];
const plausible = (minutes: number) => minutes >= 30 && minutes <= 960;

/** The sun coming up behind the hills, in the bands of the app's own mark. */
const Dawn = () => (<>
  <rect width="334" height="300" fill="#3A2C7A" />
  {([[206, '#573891'], [156, '#8A4391'], [106, '#CF5569']] as const).map(([r, fill]) => <Cut key={r}><circle cx="167" cy="262" r={r} fill={fill} /></Cut>)}
  <Cut><circle cx="167" cy="262" r="46" fill="#FFCF5C" /></Cut>
  <Ground d="M-10 262L84 246 190 262 344 244V310H-10Z" fill="#45307F" /><Ground d="M-10 280L150 270 344 282V310H-10Z" fill="#2C2154" />
</>);

/** Sleep is logged right here: two clocks and a face. It saves itself once both times make sense. */
export const SleepTile = () => {
  const { day: { sleep }, state, run } = useDay();
  const [draft, setDraft] = useState<Partial<Sleep>>({});
  const [clock, setClock] = useState<'bed' | 'wake' | null>(null);
  const seen = { ...sleep, ...draft };
  // Until something is logged the tile shows the night to aim for, and a face alone says it went that way.
  const aim = goalNight(state.targets.sleepMin);
  const untouched = !seen.bed && !seen.wake;
  const odd = !!seen.bed && !!seen.wake && !plausible(sleepMinutes({ bed: seen.bed, wake: seen.wake, quality: 'Good' }));
  const change = (part: Partial<Sleep>) => {
    const { bed, wake, quality = 'Good' } = { ...(untouched && part.quality ? aim : {}), ...seen, ...part };
    if (bed && wake && plausible(sleepMinutes({ bed, wake, quality }))) { run(logSleep({ bed, wake, quality })); setDraft({}); }
    else setDraft({ ...draft, ...part });
  };
  return (<>
    <div className="tile tall t-night">
      <svg className="art" aria-hidden="true" viewBox="0 0 173 340" preserveAspectRatio="xMaxYMax slice"><Stars at={[[112, 20], [152, 40], [92, 104], [20, 88]]} /><Moon x={138} y={80} s={0.75} /><Ground d="M-5 268L60 252 110 264 178 246V350H-5Z" fill="#2C2154" /></svg>
      <TileCover label={t('Log sleep')} onClick={() => setClock('bed')} />
      <div className="in sleep">
        <span className="lab">{t('Sleep')}</span>
        {odd ? <b>{t('Check the times')}</b> : sleep ? <Num size={30}>{duration(sleepMinutes(sleep))}</Num> : untouched ? <span className="aim"><Num size={24}>{t('Not yet')}</Num><span className="sm">{t('Goal {x}', { x: duration(state.targets.sleepMin) })}</span></span> : <Num size={24}>{t('Not yet')}</Num>}
        {(['bed', 'wake'] as const).map((k) => { const name = k === 'bed' ? t('Fell asleep') : t('Woke up'); return (
          <span key={k} className="when"><span>{name}</span><button type="button" className={untouched ? 'cell aim' : 'cell'} aria-label={`${name}: ${seen[k] ?? (untouched ? `${t('Goal').toLowerCase()} ${aim[k]}` : t('Not yet'))}`} onClick={() => setClock(k)}>{seen[k] ?? (untouched ? aim[k] : '–:–')}</button></span>); })}
        <span className="faces" role="group" aria-label={t('How was it?')}>{FACES.map((q) => <button key={q} type="button" aria-label={say(q, 'sleep')} aria-pressed={seen.quality === q} onClick={() => change({ quality: q })}><Face quality={q} size={32} /></button>)}</span>
      </div>
    </div>
    {clock === 'bed' && <TimePopup title={t('Fell asleep')} value={seen.bed ?? aim.bed} from={12} tone="night" art={<><Stars at={[[40, 40], [70, 120], [300, 150], [24, 190]]} /><Moon x={284} y={26} s={1.1} /><Ground d="M-10 270L120 254 344 268V310H-10Z" fill="#2C2154" /></>} onSet={(bed) => change({ bed })} onClose={() => setClock(null)} />}
    {clock === 'wake' && <TimePopup title={t('Woke up')} value={seen.wake ?? aim.wake} tone="night" art={<Dawn />} onSet={(wake) => change({ wake })} onClose={() => setClock(null)} />}
  </>);
};
