import type { Moment } from '@/domain/game/journey';
import { DICE, skillOf } from '@/domain/game/skills';
import { TrailScene } from '@/ui/art/scenes';
import { Flag, Ground, Sun, Cut, Peak } from '@/ui/art/shapes';
import { iconPath, SKILL_ICON } from '@/ui/icons';
import { REGIONS } from '@/domain/game/trail';

const regionOf = (m: Moment) => REGIONS.find((r) => m.ref?.startsWith(r.id)) ?? REGIONS[0];

const Stamp = ({ m }: { m: Moment }) => {
  const icon = iconPath(m.skill ? SKILL_ICON[m.skill] : 'peak');
  const teeth = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; const r = i % 2 ? 62 : 70; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L');
  return (
    <g style={{ transformOrigin: '160px 96px', animation: 'stampdown .5s .15s cubic-bezier(.3,1.4,.5,1) both' }}>
      <g transform="translate(160 96)">
        <Cut><path d={`M${teeth}Z`} fill="#fff" /></Cut><circle r="52" fill="none" stroke="#D9405E" strokeWidth="4" /><circle r="45" fill="none" stroke="#D9405E" strokeWidth="1.5" strokeDasharray="4 5" />
        <path transform="translate(-28 -28) scale(2.33)" d={icon} fill="none" stroke="#D9405E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};
const Die = ({ m }: { m: Moment }) => {
  const sides = DICE.find((d) => m.title.endsWith(d)) ?? 'd6';
  return (
    <g style={{ transformOrigin: '160px 96px', animation: 'stampdown .5s .15s cubic-bezier(.3,1.4,.5,1) both' }}>
      <Cut><path d="M160 26L222 62V130L160 166 98 130V62Z" fill="#6B4FC0" /></Cut><path d="M160 26L222 62 160 96 98 62Z" fill="#9D86DE" /><path d="M160 96L222 62V130L160 166Z" fill="#4A3A8C" />
      <text x="160" y="116" textAnchor="middle" fontSize="48" fill="#fff" style={{ fontFamily: 'var(--display)' }}>{sides}</text>
      {m.skill && <title>{skillOf(m.skill).name}</title>}
    </g>
  );
};

/** One big paper picture, 320 × 192. */
export const MomentArt = ({ m }: { m: Moment }) => {
  if (m.kind === 'stamp') return <Stamp m={m} />;
  if (m.kind === 'die') return <Die m={m} />;
  if (m.kind === 'region') return <g transform="translate(-10 -40) scale(.95)"><TrailScene id={regionOf(m).id} /></g>;
  return <><Sun x={62} y={56} r={18} /><Peak x={110} y={96} w={80} base={210} fill="#7FC4BD" /><Peak x={210} y={44} w={110} base={210} fill="#3A9A95" snow="#fff" /><Ground d="M-10 166L330 156V210H-10Z" fill="#17506A" /><Flag x={210} y={48} fill="#D9405E" /></>;
};
