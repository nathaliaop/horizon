import { CAST, type MateId } from '@/domain/game/cast';
import type { Look } from '@/domain/game/hero';
import { Hiker } from './climbers';
import { Cut } from './shapes';

/** Things and people that appear in more than one picture of the story. */
export const lookOf = (id: MateId): Look => (CAST.find((m) => m.id === id) ?? CAST[0]!).look;
export const JACK = lookOf('jack');
export const Range = ({ far, near, snow }: { far: string; near: string; snow: string }) => (
  <Cut><path d="M-20 190L70 60 120 120 190 34 268 130 310 84 400 190Z" fill={far} /><path d="M190 34L164 66 180 62 192 76 206 60 222 73Z" fill={snow} /><path d="M-20 214L60 150 150 196 250 142 400 214Z" fill={near} /></Cut>
);
export const Hut = ({ x, y, wall, roof, light, door }: { x: number; y: number; wall: string; roof: string; light: string; door: string }) => (
  <Cut t={`translate(${x} ${y})`}><rect x="-52" y="-52" width="104" height="62" fill={wall} /><path d="M-66 -48L0 -96 66 -48Z" fill={roof} /><rect x="-38" y="-38" width="26" height="24" rx="3" fill={light} /><path d="M8 10V-34H34V10Z" fill={door} /></Cut>
);
export const Pine = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M0 -90L30 -30H-30Z" fill={fill} /><path d="M0 -58L38 10H-38Z" fill={fill} /></Cut>;
export const Campfire = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M-18 8L18 16M-18 16L18 8" stroke="#F6E3B8" strokeWidth="7" strokeLinecap="round" /><path d="M0 -28C16 -10 16 8 0 10S-16 -8 0 -28Z" fill="#F0713A" /><path d="M0 -10C7 -2 7 7 0 8S-7 -2 0 -10Z" fill="#FFD468" /></Cut>
);

export type Seen = { look: Look };
export const Mate = ({ id, x, y, s }: { id: MateId; x: number; y: number; s: number }) => <Hiker look={lookOf(id)} x={x} y={y} s={s} />;
export const Cat = ({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) => (
  <Cut t={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M20 14C40 12 40 -14 30 -20" stroke="#8E94AE" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M-16 18C-20 -12 22 -12 22 18Z" fill="#8E94AE" /><path d="M-24 -30L-20 -14H0L4 -30 -4 -24H-16Z" fill="#8E94AE" /><circle cx="-10" cy="-14" r="13" fill="#A9AEC4" /><path d="M-16 -15H-14M-6 -15H-4" stroke="#2A2A44" strokeWidth="3.4" strokeLinecap="round" /><path d="M-10 -10L-12 -8H-8Z" fill="#E0608A" /></Cut>
);
export const Tent = ({ x, y, s, fill, dark }: { x: number; y: number; s: number; fill: string; dark: string }) => <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M0 -62L58 10H-58Z" fill={fill} /><path d="M0 -62L20 10H-14Z" fill={dark} /></Cut>;
export const Lamp = ({ x, y, s }: { x: number; y: number; s: number }) => <><circle cx={x} cy={y} r={34 * s} fill="#FFD468" opacity=".22" /><circle cx={x} cy={y} r={20 * s} fill="#FFD468" opacity=".3" /><Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M-7 -12C-7 -22 7 -22 7 -12" stroke="#5E2E3B" strokeWidth="3" fill="none" /><rect x="-9" y="-12" width="18" height="24" rx="5" fill="#FFD468" /><path d="M-11 -12H11M-11 12H11" stroke="#5E2E3B" strokeWidth="5" strokeLinecap="round" /></Cut></>;
/** Peak, wave and flame: the three marks of the first team. */
export const Marks = ({ x, y, s, c }: { x: number; y: number; s: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M-46 10L-34 -10 -22 10" /><path d="M-12 2C-8 -8 -4 -8 0 2S8 12 12 2" /><path d="M34 -12C44 0 42 10 34 10S24 0 34 -12Z" /></g>
);
