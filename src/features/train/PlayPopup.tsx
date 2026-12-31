import { say, t } from '@/i18n';
import { useState } from 'react';
import { logPlay } from '@/domain/actions';
import { BEATS, beatZone, RING_MAX, ringZone, WII, type Beat } from '@/domain/catalog/games';
import type { Play, Zone } from '@/domain/types';
import { run } from '@/state/store';
import { ActivityPicture } from '@/ui/art/people';
import { Btn, Card, Popup, Seg, StepTile } from '@/ui/kit';

/** They say what they played; the game itself says how hard that is. Rope with the usual pauses is steady cardio, so it counts as zone 2. */
export const PlayPopup = ({ game, onClose }: { game: Play; onClose: () => void }) => {
  const [minutes, setMinutes] = useState(25);
  const [name, setName] = useState('');
  const [beat, setBeat] = useState<Beat>('Normal');
  const [ring, setRing] = useState(15);
  const [sport, setSport] = useState(WII[0]!);
  const zone: Zone = { 'Beat Saber': beatZone(beat), 'Ring Fit': ringZone(ring), 'Wii Sports': sport.zone, Rope: 'Z2' as const }[game];
  const what = { 'Beat Saber': [name.trim(), beat], 'Ring Fit': [name.trim(), t('difficulty {n}', { n: ring })], 'Wii Sports': [sport.name], Rope: [] }[game].filter(Boolean).join(', ');
  const save = () => { run(logPlay(game, minutes, zone, what)); onClose(); };
  const worth: Record<Zone, string> = { Light: t('Counts as moving, not as cardio.'), Z2: t('Goes into your zone 2 minutes.'), VO2: t('Goes into your VO₂ max minutes.') };
  const field = (label: string) => <input className="field" aria-label={label} placeholder={label} maxLength={60} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />;
  return (
    <Popup title={say(game)} label={say(game)} onClose={onClose}>
      <Card tone="green" className="played"><ActivityPicture activity={game} /></Card>
      {game === 'Beat Saber' && <>{field(t('Song'))}<Seg small label={t('Difficulty')} options={BEATS} value={beat} onPick={setBeat} /></>}
      {game === 'Wii Sports' && <div className="chips" role="group" aria-label={t('Which game')}>{WII.map((w) => <button key={w.name} type="button" className="chip" aria-pressed={w === sport} onClick={() => setSport(w)}>{say(w.name, 'wii')}</button>)}</div>}
      {game === 'Ring Fit' && field(t('Level, like World 3'))}
      <div className={game === 'Ring Fit' ? 'mosaic' : 'stack'}>
        {game === 'Ring Fit' && <StepTile tone="lilac" label={t('Difficulty')} value={String(ring)} unit={`/ ${RING_MAX}`} onLess={() => setRing(Math.max(1, ring - 1))} onMore={() => setRing(Math.min(RING_MAX, ring + 1))} />}
        <StepTile tone="yellow" label={t('Time')} value={String(minutes)} unit="min" onLess={() => setMinutes(Math.max(5, minutes - 5))} onMore={() => setMinutes(Math.min(300, minutes + 5))} />
      </div>
      <p className="sm muted" style={{ margin: '0 4px' }}>{worth[zone]}</p>
      <Btn kind="main" big onClick={save}>{t('Save')}</Btn>
    </Popup>
  );
};
