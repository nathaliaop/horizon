import type { Look } from '@/domain/game/hero';
import { Cut } from './shapes';

export const SKIN: Record<Look['skin'], string> = { Fair: '#F6D3B8', Light: '#E8B48C', Tan: '#C98A54', Brown: '#A0633C', Deep: '#6B4028' };
export const HAIR: Record<Look['hair'], string> = { Black: '#2A2A44', 'Dark brown': '#4A3026', Brown: '#6B3A2A', Ginger: '#C9693A', Blond: '#E8C46A', Pink: '#E0608A', Grey: '#A9AEC4' };
export const JACKET: Record<Look['jacket'], string> = { Red: '#D9405E', Orange: '#F0893A', Yellow: '#E9B62F', Green: '#2F7A55', Blue: '#4C8FE0', Purple: '#7C5BD0' };
const DARK = '#2A2A44';
const FRINGE = 'M-24 -18C-22 -56 26 -54 24 -18 12 -24 4 -34 0 -38 -6 -30 -14 -24 -24 -18Z';
const CROP = 'M-25 -16C-28 -52 28 -52 25 -16 20 -24 18 -30 12 -32 0 -28 -12 -30 -19 -30 -22 -26 -23 -22 -25 -16Z';
/** Past the shoulders, with a straight fringe. */
const BOB = 'M-33 34C-36 10 -38 -2 -34 -22 -28 -62 28 -62 34 -22 38 -2 36 10 33 34 28 40 20 40 16 34L15 -20H-15L-16 34C-20 40 -28 40 -33 34Z';
const BANGS = 'M-24 -20C-26 -54 26 -54 24 -20 8 -23 -8 -23 -24 -20Z';
/** Short on the sides, soft waves on top. */
const WAVES = 'M-25 -14C-29 -26 -28 -38 -20 -44 -12 -51 0 -52 7 -49 17 -51 26 -44 27 -34 29 -27 27 -20 25 -14 22 -19 21 -24 18 -28 12 -26 7 -28 2 -33 -4 -27 -12 -27 -17 -29 -20 -24 -22 -20 -25 -14Z';
/** Brushed up and to one side. */
const SWEPT = 'M-25 -14C-28 -26 -28 -34 -25 -40 -20 -54 -4 -58 10 -56 22 -55 29 -46 27 -34 27 -26 26 -20 25 -14 22 -18 21 -24 20 -30 8 -28 -8 -32 -16 -40 -20 -34 -21 -22 -25 -14Z';
const BEARD = 'M-23.5 -14C-24 6 -14 14 0 14S24 6 23.5 -14C21 -8 19 -5 14 -4.5 8 -8 -8 -8 -14 -4.5 -19 -5 -21 -8 -23.5 -14Z';
const CURLS = [[-26, -22], [-24, -38], [-12, -49], [3, -52], [17, -45], [26, -33], [27, -18]] as const;

/** Paper portrait, on the colour of its own jacket made pale. */
export const Portrait = ({ look, size }: { look: Look; size: number }) => {
  const hair = HAIR[look.hair];
  return (
    <svg className="portrait" aria-hidden="true" width={size} height={size} viewBox="-52 -62 104 104" style={{ borderRadius: size * 0.3 }}>
      <rect x="-52" y="-62" width="104" height="104" fill="#FFF3DC" /><rect x="-52" y="-62" width="104" height="104" fill={JACKET[look.jacket]} opacity=".24" />
      <Cut>
        {look.style === 'Long' && <path d="M-34 6C-44 -72 44 -72 34 6L28 34H-28Z" fill={hair} />}
        {look.style === 'Bun' && <circle cx="0" cy="-49" r="11" fill={hair} />}
        {look.style === 'Curly' && CURLS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" fill={hair} />)}
        <path d="M-46 56C-44 22 -22 16 0 16S44 22 46 56Z" fill={JACKET[look.jacket]} />
        {look.style === 'Bangs' && <path d={BOB} fill={hair} />}
        <rect x="-9" y="2" width="18" height="20" rx="6" fill={SKIN[look.skin]} /><ellipse cx="0" cy="-16" rx="23" ry="27" fill={SKIN[look.skin]} />
        <path d={look.style === 'Bangs' ? BANGS : look.style === 'Wavy' ? WAVES : look.style === 'Swept' ? SWEPT : ['Short', 'Curly'].includes(look.style) ? CROP : FRINGE} fill={hair} />
        {look.beard && <path d={BEARD} fill={hair} />}
      </Cut>
      <circle cx="-8" cy="-12" r="2.6" fill={look.skin === 'Deep' ? '#15121F' : DARK} /><circle cx="8" cy="-12" r="2.6" fill={look.skin === 'Deep' ? '#15121F' : DARK} />
      <path d="M-6 0Q0 5 6 0" stroke={look.skin === 'Deep' || look.beard ? '#F0A79B' : '#A5493F'} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
};
/** The same person, small and on foot. */
export const Hiker = ({ look, x, y, s }: { look: Look; x: number; y: number; s: number }) => (
  <Cut t={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 -6L-13 34M7 -6L11 34" stroke={DARK} strokeWidth="10" strokeLinecap="round" />
    <rect x="-27" y="-46" width="18" height="36" rx="8" fill={look.jacket === 'Yellow' ? '#7C5BD0' : '#F0B13A'} />
    <path d="M-15 -48H13L15 0H-17Z" fill={JACKET[look.jacket]} /><path d="M10 -40L22 -18" stroke={JACKET[look.jacket]} strokeWidth="9" strokeLinecap="round" />
    {(look.style === 'Long' || look.style === 'Bangs') && <path d="M-14 -62C-20 -88 14 -92 14 -66L10 -46 -16 -44Z" fill={HAIR[look.hair]} />}
    {look.style === 'Bun' && <circle cx="-8" cy="-81" r="6" fill={HAIR[look.hair]} />}
    {look.style === 'Curly' && <circle cx="-2" cy="-68" r="16" fill={HAIR[look.hair]} />}
    <circle cx="1" cy="-63" r="12" fill={SKIN[look.skin]} /><path d="M-13 -66C-12 -84 14 -84 14 -68 5 -72 -5 -72 -13 -66Z" fill={HAIR[look.hair]} />
    {look.beard && <path d="M-8 -62C-9 -48 11 -48 12 -62 6 -57 -2 -57 -8 -62Z" fill={HAIR[look.hair]} />}
  </Cut>
);
