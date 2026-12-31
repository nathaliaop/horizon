import { say, t } from '@/i18n';
import { useRef, useState } from 'react';
import { monthDay } from '@/domain/dates';
import { amount } from '@/domain/game/guide';
import { skillOf } from '@/domain/game/skills';
import type { RegionState } from '@/domain/game/journey';
import { STAMPS_TO_OPEN } from '@/domain/game/trail';
import { useHorizon } from '@/state/store';
import { Hiker } from '@/ui/art/climbers';
import { blob } from '@/ui/art/shapes';
import { Doodles, Sticker } from '@/ui/art/stickers';
import { Icon } from '@/ui/icons';
import { Seg } from '@/ui/kit';

const [W, H] = [358, 420];
const SHEET = 'M14 16Q14 10 20 10L118 20L240 8L338 18Q345 19 345 25L342 216L346 396Q346 404 338 403L240 394L118 408L20 398Q13 397 13 390L16 206Z';
const STOPS: readonly [number, number, number][] = [[74, 203, -8], [188, 188, 6], [286, 240, 8], [174, 283, -5], [262, 353, 5]];
/** The road up to each stop, one piece at a time. */
const ROAD = ['M16 243C30 219 48 207 74 203', 'M74 203C112 193 140 174 188 188', 'M188 188C240 186 292 200 286 240', 'M286 240C276 276 226 259 174 283', 'M174 283C96 305 92 367 160 367S232 357 262 353'];
const STANDS: readonly [number, number][] = [[118, 217], [232, 212], [246, 274], [126, 315], [212, 374]];

/** How far the region is, and when the next one opens. */
const noteOf = (region: RegionState, after: RegionState | undefined): string | null => {
  const more = STAMPS_TO_OPEN - region.stamps;
  return !region.openedOn ? null
    : after && more > 0 ? t('{n} more to open {place}', { n: more, place: say(after.def.name) }) : after && !after.openedOn ? t('{place} opens on {date}', { place: say(after.def.name, 'road'), date: monthDay(after.opensOn) })
    : t('{n} of {m} goals done', { n: region.stamps, m: 5 });
};
/** The region as a folded paper map: a paved road up to what is done, dashes to what is left. The goal they touched is written at the top. */
const Sheet = ({ region, here }: { region: RegionState; /** Whether the climber walks on this one. */ here: boolean }) => {
  const { state } = useHorizon();
  const share = (s: RegionState['stops'][number]) => (s.stampedOn ? -1 : s.done / s.target);
  const closest = region.stops.reduce((best, x, i) => (share(x) > share(region.stops[best]!) ? i : best), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const at = picked ?? closest;
  const stop = region.stops[at]!;
  return (
    <div className="trail-map">
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`}>
        <path className="cut" d={SHEET} fill="var(--paper)" />
        <path d="M118 20L240 8V394L118 408Z" fill="var(--fold)" />
        <path d={blob(190, 266, 118, 92, 3)} fill="var(--land)" />
        <path d="M118 22V406M240 10V392" stroke="var(--crease)" strokeWidth="2" strokeDasharray="6 7" />
        <Doodles id={region.def.id} />
        {ROAD.map((d, i) => (region.stops[i]!.stampedOn
          ? <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke="var(--road)" strokeWidth="11" /><path d={d} stroke="var(--paper)" strokeWidth="2" strokeDasharray="5 7" /></g>
          : <path key={i} d={d} fill="none" stroke="var(--road)" strokeWidth="6" strokeLinecap="round" strokeDasharray="8 13" opacity={region.openedOn ? 0.75 : 0.35} />))}
        {STOPS.map(([x, y, turn], i) => { const s = region.stops[i]!; return (
          <g key={s.def.id}>{i === at && <circle cx={x} cy={y} r="39" fill="var(--glow)" />}
            <Sticker id={s.def.id} x={x} y={y} turn={turn} s={i === at ? 1.08 : 0.95} done={!!s.stampedOn} ahead={!region.openedOn} />
            {!s.stampedOn && region.openedOn && <g transform={`translate(${x} ${y + 38})`}><rect x="-27" y="-10" width="54" height="20" rx="10" fill="var(--road)" /><text y="4.5" fontSize="12.5" fontWeight="800" textAnchor="middle" fill="var(--paper)">{s.done}/{s.target}</text></g>}
          </g>); })}
        {state.story.hero && here && <Hiker look={state.story.hero.look} x={STANDS[closest]![0]} y={STANDS[closest]![1]} s={0.5} />}
      </svg>
      <div className="map-title" aria-live="polite">
        <h2>{stop.name}</h2><span>{stop.ask}</span>
        <span className="sm">{!region.openedOn ? t('3 goals on the last map open this, from {date}', { date: monthDay(region.opensOn) }) : `${t('{n} of {m}', { n: stop.done, m: amount(stop.target, stop.def.unit) })} · ${stop.stampedOn ? t('Done {date}', { date: monthDay(stop.stampedOn) }) : t('+1 step in {skill}', { skill: stop.def.skills.map((x) => say(skillOf(x).name)).join(', ') })}`}</span>
      </div>
      {STOPS.map(([x, y], i) => <button key={i} type="button" className="map-stop" aria-label={`${say(region.stops[i]!.def.place)}, ${region.stops[i]!.name}`} aria-pressed={i === at} onClick={() => setPicked(i)} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }} />)}
    </div>
  );
};
interface MapsProps { region: RegionState; world: readonly RegionState[]; onRegion: (key: string) => void }
/** One map at a time, with the tabs of the ones around it. */
export const TrailMap = ({ region, world, onRegion }: MapsProps) => {
  const index = world.indexOf(region);
  /** Three tabs are enough: this map, the one before and the one after. */
  const first = Math.max(0, Math.min(index - 1, world.length - 3));
  const near = world.slice(first, first + 3);
  const from = useRef<number | null>(null);
  /** A sideways swipe turns to the next map, like the tabs above it. */
  const turn = (x: number) => {
    const by = from.current === null ? 0 : x - from.current;
    const to = Math.abs(by) < 50 ? undefined : world[index + (by < 0 ? 1 : -1)];
    from.current = null;
    if (to) onRegion(to.key);
  };
  const note = noteOf(region, world[index + 1]);
  return (
    <div id="trail" className="stack span" onTouchStart={(e) => { from.current = e.touches[0]!.clientX; }} onTouchEnd={(e) => turn(e.changedTouches[0]!.clientX)}>
      <Seg label={t('Map')} options={near.map((r) => ({ value: r.key, label: say(r.def.name) }))} value={region.key} onPick={onRegion} />
      <Sheet key={region.key} region={region} here={!!region.openedOn} />
      {note && <p className="sm map-note">{note}</p>}
    </div>
  );
};
/** On a computer: this map and the next side by side, with arrows to the others. */
export const TrailMaps = ({ region, world, onRegion }: MapsProps) => {
  const first = Math.min(world.indexOf(region), world.length - 2);
  const now = world.findLast((r) => r.openedOn);
  return (
    <div id="trail" className="maps">
      {world.slice(first, first + 2).map((r) => { const note = noteOf(r, world[world.indexOf(r) + 1]); return (
        <section key={r.key} aria-label={say(r.def.name)}><div className="between"><h2>{say(r.def.name)}</h2>{note && <span className="sm">{note}</span>}</div><Sheet region={r} here={r === now} /></section>); })}
      {world.length > 2 && <div className="swipe-at">
        <button type="button" aria-label={t('Maps before')} disabled={first === 0} onClick={() => onRegion(world[first - 1]!.key)}><Icon name="left" size={20} weight={2.6} /></button>
        {world.map((r, i) => <i key={r.key} aria-hidden="true" className={i === first || i === first + 1 ? 'at' : undefined} />)}
        <button type="button" aria-label={t('Maps after')} disabled={first >= world.length - 2} onClick={() => onRegion(world[first + 1]!.key)}><Icon name="right" size={20} weight={2.6} /></button>
      </div>}
    </div>
  );
};
