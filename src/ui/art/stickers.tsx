import type { ReactNode } from 'react';
import type { RegionId } from '@/domain/game/trail';

const INK = '#2C2154';
const star = (r: number, k = 0.48) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z';

/** One thing per goal, about 52 wide, drawn around its middle. */
const THINGS: Record<string, ReactNode> = {
  hydrated: <><path d="M-17 -24H17L12 24H-12Z" fill="#E4F6FF" /><path d="M-15 -8H15L12 24H-12Z" fill="#4FB3E8" /><path d="M6 -14L14 -34" stroke="#E8574F" strokeWidth="5" strokeLinecap="round" /></>,
  care: <><rect x="-20" y="-6" width="40" height="28" rx="8" fill="#F49BB5" /><rect x="-22" y="-20" width="44" height="15" rx="5" fill={INK} /><path d="M0 16C-10 9 -8 1 -3 1C-1 1 0 3 0 4C0 3 1 1 3 1C8 1 10 9 0 16Z" fill="#fff" /></>,
  lifts: <><path d="M-16 0H16" stroke={INK} strokeWidth="7" /><rect x="-20" y="-18" width="11" height="36" rx="4" fill="#E8574F" /><rect x="9" y="-18" width="11" height="36" rx="4" fill="#E8574F" /><rect x="-28" y="-11" width="8" height="22" rx="3" fill={INK} /><rect x="20" y="-11" width="8" height="22" rx="3" fill={INK} /></>,
  easy: <><path d="M-26 -14L-10 -16C-6 -6 4 -2 16 2C24 4 27 9 26 14H-26Z" fill="#F0803C" /><path d="M-27 14H27V20H-27Z" fill={INK} /><path d="M-4 -8L-9 -2M4 -4L-1 2" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
  calm: <><path d="M0 -22C12 -10 12 8 0 18C-12 8 -12 -10 0 -22Z" fill="#B48CF0" /><path d="M-26 -6C-12 -8 -2 4 0 18C-14 20 -26 10 -26 -6ZM26 -6C12 -8 2 4 0 18C14 20 26 10 26 -6Z" fill="#7C5BD0" /></>,
  mobility: <><path d="M2 8V27M2 27H9M8 8L13 16L4 18" stroke="#F0803C" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-14 -2C-10 -10 8 -12 22 -2C20 8 8 12 -2 10C-10 9 -16 5 -14 -2Z" fill="#F49BB5" /><path d="M-10 2C-20 -4 -4 -12 -10 -21C-13 -25 -19 -24 -20 -19" stroke="#F49BB5" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-23 -20L-25 -12L-18 -15Z" fill={INK} /><circle cx="-15" cy="-22" r="1.6" fill={INK} /><path d="M2 -2C8 -4 14 -3 18 -1" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
  protein: <><path d="M-26 -2H26C26 14 14 22 0 22S-26 14 -26 -2Z" fill="#E8574F" /><ellipse cx="0" cy="-3" rx="26" ry="8" fill={INK} /><ellipse cx="-6" cy="-6" rx="13" ry="8" fill="#fff" /><circle cx="-6" cy="-7" r="5" fill="#FFC23C" /></>,
  caffeine: <><rect x="-14" y="-22" width="28" height="46" rx="6" fill="#6D7BD8" /><rect x="-12" y="-26" width="24" height="6" rx="3" fill={INK} /><path d="M4 -12L-8 4H-1L-4 16L8 -1H1Z" fill="#FFD24D" /></>,
  z2week: <><path d="M0 22C-34 0 -24 -22 -11 -22C-4 -22 0 -17 0 -13C0 -17 4 -22 11 -22C24 -22 34 0 0 22Z" fill="#E8574F" /><path d="M-20 -2H-8L-3 -10L3 7L8 -2H20" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>,
  weigh: <><rect x="-23" y="-23" width="46" height="46" rx="10" fill="#5B9BD5" /><path d="M-14 -4C-12 -20 12 -20 14 -4Z" fill="#fff" /><path d="M0 -5L6 -13" stroke={INK} strokeWidth="4" strokeLinecap="round" /></>,
  hard: <><path d="M-24 22V10H-10V-2H4V-14H24V22Z" fill="#F0803C" /><path d="M-24 10H-10V-2H4V-14H24" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" /></>,
  fourweek: <><rect x="-23" y="-18" width="46" height="40" rx="7" fill="#fff" /><path d="M-23 -6V-11Q-23 -18 -16 -18H16Q23 -18 23 -11V-6Z" fill="#E8574F" /><path d="M-11 -24V-14M11 -24V-14" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M-13 4H-6M6 4H13M-13 14H-6M6 14H13" stroke="#7C5BD0" strokeWidth="6" strokeLinecap="round" /></>,
  sleep: <><path d="M10 -24A25 25 0 1 0 22 12A20 20 0 0 1 10 -24Z" fill="#FFC94A" /><path transform="translate(14 -10)" d={star(7)} fill="#7C5BD0" /></>,
  sugar: <><path d="M-13 -8L-28 -16V14L-13 6ZM13 -8L28 -16V14L13 6Z" fill="#7C5BD0" /><circle r="16" fill="#F49BB5" /><path d="M-9 -9C2 -4 -2 6 9 9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>,
  steps: <><path d="M-16 -22C-6 -24 -4 -10 -8 0C-10 5 -18 5 -20 0C-23 -9 -24 -21 -16 -22Z" fill="#3FB5A3" /><path d="M-19 7C-15 9 -11 9 -8 7C-7 14 -11 17 -14 16C-18 16 -20 12 -19 7Z" fill="#3FB5A3" /><path d="M16 -14C24 -13 23 -1 20 8C18 13 10 13 8 8C4 -2 6 -16 16 -14Z" fill="#F0803C" /><path d="M8 15C11 17 15 17 19 15C20 20 18 24 14 24C11 25 7 22 8 15Z" fill="#F0803C" /></>,
  stretch: <><circle cx="-14" cy="-18" r="7" fill={INK} /><path d="M-12 -8C-2 -6 8 2 24 4" stroke="#F49BB5" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M-14 -8L-18 16H24" stroke="#7C5BD0" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
  allround: <><circle r="24" fill="#3FB5A3" /><circle r="17" fill="#fff" /><path d="M10 -10L4 4L-10 10L-4 -4Z" fill="#E8574F" /><circle r="3" fill={INK} /></>,
};
/** A drawing cut out with a white edge. Until it is done it waits as a pale shape. */
export const Sticker = ({ id, x, y, turn, s = 1, done, ahead }: { id: string; x: number; y: number; turn: number; s?: number; done: boolean; ahead: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${turn}) scale(${s})`}><g className="stick-edge">{THINGS[id]}</g><g opacity={ahead ? 0.35 : 1}>{THINGS[id]}</g></g>
    {done && <g transform="translate(25 -23)"><path d="M0 -20V-15M14 -14L11 -11M20 0H15M14 14L11 11M-14 -14L-11 -11" stroke="#F5A300" strokeWidth="3" strokeLinecap="round" /><path d={star(12)} fill="#FFB81C" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>}
  </g>
);
const WAVES = 'M0 0q5 -7 10 0q5 -7 10 0q5 -7 10 0M-8 11q5 -7 10 0q5 -7 10 0q5 -7 10 0';
const PINE = 'M0 0V-6M-9 -6L0 -26L9 -6Z';
const MOUNT = 'M-26 0L-8 -32L2 -18L10 -30L26 0';
const CACTUS = 'M0 0V-30M0 -10H-9V-20M0 -14H9V-25';
const HOUSE = 'M-14 0V-16L0 -28L14 -16V0ZM-4 0V-10H4V0';
const SKY = 'M-8 -12A8 8 0 1 0 8 -12A8 8 0 1 0 -8 -12M0 -26V-30M0 2V6M14 -12H18M-14 -12H-18M10 -22L13 -25M-10 -22L-13 -25M10 -2L13 1M-10 -2L-13 1';
const STEPS = 'M-26 0H26M-20 -8H20M-14 -16H14M-8 -24H8';
const BOAT = 'M-18 -6H18L12 4H-12ZM0 -6V-30L14 -10H0';
const GEYSER = 'M-18 0Q0 -7 18 0M0 -5V-30M-4 -6Q-4 -24 -15 -27M4 -6Q4 -24 15 -27';
const STUPA = 'M-20 0H20M-14 0Q-14 -14 0 -14T14 0M-5 -14V-20H5V-14M0 -20V-32M-28 -26Q-12 -21 0 -32Q12 -21 28 -26';
const KIWI = 'M-14 -14C-14 -26 6 -28 10 -18L25 -11L10 -13C8 -3 -14 -2 -14 -14M-4 -5V2M4 -6V2';
const ACACIA = 'M0 0V-16M0 -10L-10 -20M0 -12L10 -20M-22 -20Q0 -37 22 -20Z';
const PALM = 'M0 0Q4 -14 0 -26Q-10 -32 -16 -22M0 -26Q10 -32 16 -22M0 -26Q-6 -38 -14 -34M0 -26Q6 -38 14 -34';
const FALL = 'M-14 -32H14M-7 -32V-4M0 -32V-6M7 -32V-4M-15 2q5 -6 10 0q5 -6 10 0q5 -6 10 0';
const CHURCH = 'M-12 0V-18L0 -28L12 -18V0ZM0 -28V-37M-4 -34H4M-4 0V-9H4V0M12 0H24V-12H12';
/** Left, right, top right and bottom left. */
const CORNERS = [[54, 264], [312, 280], [314, 142], [54, 336]] as const;
const DRAWN: Partial<Record<RegionId, readonly [string, string, string, string]>> = {
  atacama: [CACTUS, MOUNT, SKY, CACTUS], peru: [STEPS, HOUSE, MOUNT, STEPS], norway: [MOUNT, BOAT, PINE, WAVES],
  iceland: [GEYSER, HOUSE, MOUNT, WAVES], nepal: [STUPA, MOUNT, MOUNT, HOUSE], zealand: [KIWI, PINE, BOAT, WAVES],
  tanzania: [ACACIA, MOUNT, SKY, ACACIA], bahia: [FALL, PALM, SKY, PALM], minas: [CHURCH, FALL, MOUNT, HOUSE],
};
/** What is pencilled on the map around the road. */
export const Doodles = ({ id }: { id: RegionId }) => (
  <g transform="translate(0 22)" fill="none" stroke="var(--pencil)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    {DRAWN[id]?.map((d, i) => <path key={i} transform={`translate(${CORNERS[i]!.join(' ')})`} d={d} />)}
    {id === 'patagonia' && <><path d="M26 268L40 236L48 246L56 226L72 268M50 240L56 246L61 240" /><path transform="translate(300 128)" d={WAVES} /><path transform="translate(40 316)" d={WAVES} /><path d="M298 284C290 270 294 254 304 254S318 270 310 284ZM304 254L313 258M300 284L296 288M308 284L312 288" /></>}
    {id === 'alps' && <><path d="M22 268L44 228L66 268M35 244L41 250L45 244L50 250L54 246M58 254L70 238L86 268" /><path transform="translate(306 138)" d={PINE} /><path transform="translate(328 144)" d={PINE} /><path d="M292 282V264L309 250L326 264V282ZM304 282V270H314V282M286 268L309 249L332 268" /><path transform="translate(38 322)" d={PINE} /><path transform="translate(60 332)" d={PINE} /></>}
    {id === 'japan' && <><path d="M20 266C36 256 40 238 46 230H58C64 238 68 256 84 266M43 236L48 241L52 236L56 241L61 236" /><path d="M292 254H330M296 262H326M301 254V286M321 254V286M288 252Q311 260 334 252" /><path transform="translate(300 132)" d={WAVES} /><path transform="translate(38 322)" d={WAVES} /></>}
  </g>
);
