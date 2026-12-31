import { Cut, Flag } from '@/ui/art/shapes';

type P = readonly [number, number];
/** The way up: from the foot of the hill to the flag, as one curve. */
const WAY: readonly [P, P, P, P] = [[36, 170], [140, 172], [240, 170], [314, 66]];
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const at = ([x, y]: P) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const FULL = `M${at(WAY[0])}C${at(WAY[1])} ${at(WAY[2])} ${at(WAY[3])}`;

/** Progress to the goal weight as a climb: the path is lit up to where they are. */
export const Slope = ({ share }: { share: number }) => {
  const [a, b, c, d] = WAY;
  const [ab, bc, cd] = [mix(a, b, share), mix(b, c, share), mix(c, d, share)];
  const [abc, bcd] = [mix(ab, bc, share), mix(bc, cd, share)];
  const here = mix(abc, bcd, share);
  return (
    <svg className="art" aria-hidden="true" viewBox="0 0 358 228" preserveAspectRatio="xMaxYMax slice">
      <Cut><path d="M-60 170H36C140 172 240 170 314 66L372 96V240H-60Z" fill="#10406b" /></Cut>
      <Flag x={314} y={66} fill="#D9405E" />
      <g fill="none" strokeLinecap="round"><path d={FULL} stroke="rgb(255 255 255 / .3)" strokeWidth="10" />
        <path d={`M${at(a)}C${at(ab)} ${at(abc)} ${at(here)}`} stroke="#FFD468" strokeWidth="10" /></g>
      <circle cx={here[0]} cy={here[1]} r="10" fill="#fff" stroke="#FFD468" strokeWidth="5" />
    </svg>
  );
};
