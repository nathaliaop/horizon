import { useState, type ReactNode } from 'react';
import type { PoseId } from '@/domain/catalog/workouts';
import type { Activity, Quality } from '@/domain/types';
import { calm } from './moves';
import { Cut } from './shapes';

interface Pose { head: [number, number]; back: string; body: string; front: string; /** A wall, a post or a step. */ prop?: string }
/** The steps of a move that moves, in a loop. Same points in the same order as each other. What is held stays still. */
type Step = Pick<Pose, 'back' | 'front'>;
const DEADBUG = { back: 'M56 136L62 102M102 140L112 110 136 112', front: 'M60 134L64 100M100 138L108 108 132 110' };
const BIRDDOG = { back: 'M66 114L68 148M108 114L110 148 132 148', front: 'M62 106L60 148M106 114L106 148 128 148' };
const KNEES_UP = { back: 'M92 140L110 110 122 152', front: 'M82 104L66 130M94 104L112 130M86 140L66 110 54 152' };
const ARM_UP = { back: 'M56 138L88 126', front: 'M54 136L62 94M92 142L112 116 136 146' };
const STEPS: Partial<Record<PoseId, readonly Step[]>> = {
  // Always the opposite arm and leg.
  deadbug: [DEADBUG, { back: 'M56 136L30 114M102 140L112 110 136 112', front: 'M60 134L64 100M100 138L124 132 148 126' }, DEADBUG, { back: 'M56 136L62 102M102 140L126 134 150 128', front: 'M60 134L34 110M100 138L108 108 132 110' }],
  birddog: [BIRDDOG, { back: 'M66 114L68 148M108 114L129 107 150 100', front: 'M62 106L28 92M106 114L106 148 128 148' }, BIRDDOG, { back: 'M66 114L32 100M108 114L110 148 132 148', front: 'M62 106L60 148M106 114L128 106 150 98' }],
  hip: [{ back: 'M92 140L72 122 112 152', front: 'M82 104L66 130M94 104L112 130M86 140L54 138 42 152' }, KNEES_UP, { back: 'M92 140L124 138 136 152', front: 'M82 104L66 130M94 104L112 130M86 140L106 122 66 152' }, KNEES_UP],
  openbook: [{ ...ARM_UP, front: 'M54 136L92 118M92 142L112 116 136 146' }, ARM_UP, { ...ARM_UP, front: 'M54 136L26 108M92 142L112 116 136 146' }, ARM_UP],
};
const POSES: Record<PoseId, Pose> = {
  deadbug: { head: [32, 138], back: 'M56 136L30 114M102 140L112 110 136 112', body: 'M54 140H98', front: 'M60 134L64 100M100 138L124 132 148 126' },
  plank: { head: [42, 98], back: 'M64 112L74 78', body: 'M62 114L100 128', front: 'M62 116L56 148H36M104 130L152 146' },
  birddog: { head: [46, 102], back: 'M66 114L68 148M108 114L150 100', body: 'M66 110H106', front: 'M62 106L28 92M106 114V148H128' },
  balance: { head: [92, 76], back: 'M92 124L112 132 98 144', body: 'M92 96V120', front: 'M90 98L64 90M94 98L120 90M90 124V152' },
  hip: { head: [88, 82], back: 'M92 140L124 132 140 152', body: 'M88 102V136', front: 'M82 104L66 130M94 104L112 130M86 140L56 132 40 152' },
  chest: { head: [92, 58], back: 'M86 124L70 154', body: 'M90 80L86 116', front: 'M92 84L118 84 118 58M88 124L104 138 102 154', prop: 'M130 30V154' },
  lat: { head: [66, 92], back: 'M44 122L60 136 54 154', body: 'M70 108L46 118', front: 'M76 104L120 94M46 124L70 134 66 154', prop: 'M128 40V154' },
  flexor: { head: [78, 58], back: 'M78 118L60 150H30', body: 'M78 80V112', front: 'M80 84L98 108M82 118L112 116 112 152' },
  ham: { head: [96, 64], back: 'M58 116L56 154', body: 'M84 82L62 108', front: 'M88 84L112 108M64 114L132 126', prop: 'M118 138H152M126 138V154M146 138V154' },
  glute: { head: [30, 138], back: 'M96 142L116 112 92 106', body: 'M52 142H90', front: 'M56 138L98 118M94 140L104 98 136 90' },
  calf: { head: [100, 60], back: 'M84 122L48 152', body: 'M96 82L84 114', front: 'M100 84L134 76M88 122L110 132 106 154', prop: 'M144 30V154' },
  openbook: { head: [28, 138], back: 'M56 138L88 126', body: 'M50 142H90', front: 'M54 136L76 96M92 142L112 116 136 146' },
};
const Limbs = ({ paths, ...rest }: { paths: readonly string[]; strokeWidth: string; opacity?: string }) => {
  // Each step is held for a moment, then flows into the next one.
  const n = paths.length;
  const times = paths.flatMap((_, i) => [i / n, (i + .4) / n]);
  return (
    <path d={paths[0]} {...rest}>
      {n > 1 && paths.some((d) => d !== paths[0]) && <animate attributeName="d" dur={`${n * 1.5}s`} repeatCount="indefinite" calcMode="spline" values={[...paths.flatMap((d) => [d, d]), paths[0]].join(';')} keyTimes={[...times, 1].join(';')} keySplines={times.map(() => '.4 0 .4 1').join(';')} />}
    </path>
  );
};
/** Paper people in the colour of their tile. A move that moves does so, unless the phone asks for no motion. */
export const Person = ({ pose }: { pose: PoseId }) => {
  const p = POSES[pose];
  const [still] = useState(calm);
  const steps = (!still && STEPS[pose]) || [p];
  return (
    <g key={pose} transform="translate(12 38) scale(.94)" stroke="var(--bar)">
      <path d="M14 156H160" strokeWidth="5" strokeLinecap="round" opacity=".35" />
      {p.prop && <path d={p.prop} fill="none" strokeWidth="9" strokeLinecap="round" opacity=".35" />}
      <Cut>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Limbs paths={steps.map((x) => x.back)} strokeWidth="10" opacity=".55" /><path d={p.body} stroke="#fff" strokeWidth="17" /><Limbs paths={steps.map((x) => x.front)} strokeWidth="10" />
        </g>
        <circle cx={p.head[0]} cy={p.head[1]} r="11" fill="var(--bar)" stroke="none" />
      </Cut>
    </g>
  );
};
export const Runner = () => (
  <g transform="translate(18 22) scale(.86)">
    <Cut>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke="#45459C" strokeWidth="10">
        <path d="M112 88L92 100 84 88M104 118L86 132 66 126" opacity=".6" /><path d="M114 88L106 114" stroke="#fff" strokeWidth="18" /><path d="M114 88L130 102 146 94M106 118L128 130 122 154" />
      </g>
      <circle cx="124" cy="68" r="11" fill="#45459C" />
    </Cut>
  </g>
);
const FACE: Record<Quality, { fill: string; d: string; r: number }> = {
  Fair: { fill: '#fff', r: 22, d: 'M20 28q3 3 6 0M34 28q3 3 6 0M24 38H36' },
  Good: { fill: '#FFE08F', r: 22, d: 'M20 28q3 3 6 0M34 28q3 3 6 0M22 36q8 7 16 0' },
  Great: { fill: '#FFCF5C', r: 18, d: 'M20 28q3 -4 6 0M34 28q3 -4 6 0M22 33q8 10 16 0' },
};
export const Face = ({ quality, size = 60 }: { quality: Quality; size?: number }) => {
  const x = FACE[quality];
  return (
    <svg aria-hidden="true" width={size} height={size * 0.93} viewBox="0 0 60 56" style={{ overflow: 'visible' }}>
      {quality === 'Great' && Array.from({ length: 8 }, (_, i) => <path key={i} d="M30 1V9" stroke="#FFB52E" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45} 30 30)`} />)}
      <Cut><circle cx="30" cy="30" r={x.r} fill={x.fill} /></Cut><path d={x.d} fill="none" stroke="#2C2154" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};
const ACTIVITY: Record<Activity, ReactNode> = {
  'Walk / Jog': <><Cut><path d="M6 34V18C14 24 20 20 24 14L42 28C52 30 56 34 56 40H6Z" fill="#F0693C" /></Cut><path d="M6 40H56" stroke="#fff" strokeWidth="5" /></>,
  'Brisk walk': <><Cut><path d="M0 44L18 18 32 34 42 22 60 44Z" fill="#2C8049" /></Cut><circle cx="44" cy="10" r="6" fill="#FFCF5C" /></>,
  'Incline walk': <Cut><path d="M4 42L56 10V42Z" fill="#F0893A" /></Cut>,
  Elliptical: <Cut><g fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="16" cy="32" r="11" stroke="#FFCF5C" strokeWidth="5" /><path d="M16 32L46 40M30 36L44 8L52 10" stroke="#F0693C" strokeWidth="5" /></g></Cut>,
  Bike: <Cut><g fill="none" strokeLinejoin="round" strokeLinecap="round"><circle cx="14" cy="32" r="11" stroke="#6B4FC0" strokeWidth="5" /><circle cx="46" cy="32" r="11" stroke="#6B4FC0" strokeWidth="5" /><path d="M14 32L24 14H40L46 32M24 14L30 32L40 14M20 12H28" stroke="#F0693C" strokeWidth="4" /></g></Cut>,
  Stairs: <Cut><path d="M6 44V34H20V24H34V14H48V4H56V44Z" fill="#D9405E" /></Cut>,
  'Ring Fit': <Cut><circle cx="30" cy="24" r="16" fill="none" stroke="#3FA7A0" strokeWidth="7" /><path d="M14 18V30M46 18V30" stroke="#fff" strokeWidth="8" strokeLinecap="round" /></Cut>,
  'Beat Saber': <Cut><g strokeLinecap="round"><path d="M12 4L35 32" stroke="#E4578C" strokeWidth="5" /><path d="M48 4L25 32" stroke="#4C8FE0" strokeWidth="5" /><path d="M37 34L44 43M23 34L16 43" stroke="#2A2A66" strokeWidth="7" /></g></Cut>,
  'Wii Sports': <Cut><g transform="rotate(38 30 24)"><ellipse cx="30" cy="15" rx="12" ry="14" fill="#FFCF5C" /><path d="M23 11H37M22 18H38M27 4V27M33 4V27" stroke="#fff" strokeWidth="1.8" /><path d="M30 31V47" stroke="#D9405E" strokeWidth="6" strokeLinecap="round" /></g></Cut>,
  Rope: <Cut><path d="M17 26C13 -8 47 -8 43 26" fill="none" stroke="#E4578C" strokeWidth="4" /><path d="M17 26V42M43 26V42" stroke="#2A2A66" strokeWidth="7" strokeLinecap="round" /></Cut>,
  Run: <Cut><path d="M34 2L12 26H28L22 46 48 18H32Z" fill="#FFCF5C" /></Cut>,
};
export const ActivityPicture = ({ activity }: { activity: Activity }) => (
  <svg aria-hidden="true" width="50" height="40" viewBox="0 0 60 48" style={{ overflow: 'visible' }}>{ACTIVITY[activity]}</svg>
);
