import type { RegionId } from '@/domain/game/trail';
import { Cloud, Ground, Peak, Sun } from './shapes';

export type Tone = 'coral' | 'yellow' | 'green' | 'blue' | 'night' | 'lilac' | 'pink' | 'aqua' | 'orange' | 'lean' | 'fat';
/** The three layers of each map's landscape, from far to near. */
const SCENE: Record<RegionId, readonly [far: string, near: string, ground: string]> = {
  patagonia: ['#B9A5EA', '#7F66C8', '#47377F'], atacama: ['#F2B48A', '#C9683F', '#7A3B34'], peru: ['#A9D67E', '#4F9A5B', '#24583F'],
  alps: ['#8CC7E6', '#3E86BB', '#1F5283'], norway: ['#9CC9D8', '#3F7F98', '#1F4A5E'], iceland: ['#C6D0EE', '#6B7FB8', '#33406F'],
  japan: ['#F2A0A0', '#46549C', '#26315E'], nepal: ['#B7C6F2', '#5B6FC0', '#2C3A7A'], zealand: ['#A5DCC8', '#3FA08A', '#1D5B52'],
  tanzania: ['#F6CE7C', '#B98A4A', '#6A4A2C'], bahia: ['#F5B27C', '#7FA85A', '#35592F'], minas: ['#B5DB9A', '#5FA35B', '#2C6A44'],
};
/** Wide trail scene, 358 × 300. */
export const TrailScene = ({ id }: { id: RegionId }) => {
  const [far, near, ground] = SCENE[id];
  return <><Sun x={212} y={54} r={22} fill={id === 'japan' ? '#D9405E' : '#FFD98A'} /><Cloud x={28} y={150} s={0.8} /><Peak x={180} y={150} w={90} base={320} fill={far} /><Peak x={286} y={72} w={120} base={320} fill={near} snow="#fff" /><Ground d="M-10 270L90 246 200 262 370 236V320H-10Z" fill={ground} /></>;
};
