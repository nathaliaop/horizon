import { useState, type ReactNode } from 'react';
import type { HowTo, Muscle } from '@/domain/catalog/howto';
import { Cut } from './shapes';

const HOT = '#FF9A3C';
const WARM = '#FFCF5C';
const SKIN = '#D58C94';
const IRON = '#FFE9E4';
const FRAME = '#6B5BB0';
type P = readonly [number, number];
/** The joints of one position, on a 160 by 150 sheet with the floor at 142. */
interface Pose { head: P; shoulder: P; hip: P; elbow: P; hand: P; knee: P; foot: P; knee2?: P; foot2?: P; elbow2?: P; hand2?: P }
type Joint = keyof Pose;
interface Move { a: Pose; b: Pose; hot: 'arm' | 'leg' | 'core'; load?: 'dumbbell' | 'barbell' | 'cable' | 'handle'; at?: Joint; /** Where the cable comes from. */ from?: P; frame?: ReactNode; front?: true; sled?: true }

const bench = (d: string) => <path d={d} fill={FRAME} />;
const post = (d: string) => <path d={d} fill="none" stroke="#4A3D86" strokeWidth="7" strokeLinecap="round" />;
const stand: Pose = { head: [84, 25], shoulder: [80, 45], hip: [78, 84], elbow: [82, 65], hand: [84, 85], knee: [82, 112], foot: [80, 138] };

const MOVES: Readonly<Record<string, Move>> = {
  u1a: { hot: 'arm', load: 'dumbbell',
    a: { head: [80, 44], shoulder: [76, 64], hip: [76, 98], elbow: [80, 38], hand: [56, 46], knee: [80, 119], foot: [78, 138] },
    b: { head: [80, 44], shoulder: [76, 64], hip: [76, 98], elbow: [80, 38], hand: [82, 14], knee: [80, 119], foot: [78, 138] } },
  u1b: { hot: 'arm', load: 'handle', front: true, frame: <>{post('M80 100V140M58 140H102')}{bench('M62 20H98V104H62Z')}{bench('M52 98H108V108H52Z')}</>,
    a: { head: [80, 28], shoulder: [80, 50], hip: [80, 88], elbow: [54, 54], hand: [34, 46], knee: [66, 110], foot: [64, 138] },
    b: { head: [80, 28], shoulder: [80, 50], hip: [80, 88], elbow: [56, 66], hand: [73, 56], knee: [66, 110], foot: [64, 138] } },
  u2a: { hot: 'arm', load: 'cable', frame: <>{post('M124 12V140M84 12H124M58 118V140')}{bench('M42 112H78V120H42ZM80 88H104V97H80Z')}<path d="M116 66H136V132H116Z" fill={FRAME} /></>,
    a: { head: [64, 46], shoulder: [60, 66], hip: [60, 104], elbow: [74, 48], hand: [84, 30], knee: [90, 106], foot: [92, 138] },
    b: { head: [60, 47], shoulder: [56, 67], hip: [60, 104], elbow: [60, 88], hand: [80, 72], knee: [90, 106], foot: [92, 138] } },
  u2b: { hot: 'arm', load: 'dumbbell', front: true,
    a: { head: [80, 36], shoulder: [80, 58], hip: [80, 92], elbow: [56, 70], hand: [54, 48], knee: [72, 116], foot: [70, 138] },
    b: { head: [80, 36], shoulder: [80, 58], hip: [80, 92], elbow: [56, 36], hand: [62, 14], knee: [72, 116], foot: [70, 138] } },
  u3a: { hot: 'arm', load: 'cable', from: [134, 134], frame: post('M134 14V140M116 140H146'),
    a: { ...stand, elbow: [78, 67], hand: [90, 87] }, b: { ...stand, elbow: [80, 67], hand: [98, 50] } },
  u3b: { hot: 'arm', load: 'cable', front: true, from: [80, 136],
    a: { head: [80, 24], shoulder: [80, 47], hip: [80, 84], elbow: [62, 68], hand: [72, 88], knee: [72, 112], foot: [70, 138] },
    b: { head: [80, 24], shoulder: [80, 47], hip: [80, 84], elbow: [50, 46], hand: [70, 58], knee: [72, 112], foot: [70, 138] } },
  u4a: { hot: 'arm', load: 'barbell', at: 'hand',
    a: { head: [118, 54], shoulder: [100, 66], hip: [60, 82], elbow: [98, 88], hand: [96, 110], knee: [76, 110], foot: [70, 138] },
    b: { head: [118, 54], shoulder: [100, 66], hip: [60, 82], elbow: [76, 60], hand: [86, 84], knee: [76, 110], foot: [70, 138] } },
  u4b: { hot: 'core', load: 'handle', frame: <>{post('M66 116V140M126 116V140M22 104V140')}{bench('M56 108H146V117H56Z')}{bench('M12 96H34V106H12Z')}</>,
    a: { head: [130, 88], shoulder: [110, 96], hip: [68, 98], elbow: [118, 74], hand: [136, 66], knee: [48, 74], foot: [26, 90] },
    b: { head: [112, 62], shoulder: [100, 78], hip: [68, 98], elbow: [96, 56], hand: [112, 42], knee: [48, 74], foot: [26, 90] } },
  l1a: { hot: 'leg', frame: <>{post('M62 118V140M44 140H88')}{bench('M34 48L42 46 50 106H92V115H42Z')}</>,
    a: { head: [58, 42], shoulder: [54, 62], hip: [60, 99], elbow: [58, 82], hand: [72, 96], knee: [94, 99], foot: [88, 128] },
    b: { head: [58, 42], shoulder: [54, 62], hip: [60, 99], elbow: [58, 82], hand: [72, 96], knee: [94, 99], foot: [124, 94] } },
  l1b: { hot: 'leg', load: 'dumbbell', a: stand,
    b: { head: [116, 62], shoulder: [98, 72], hip: [60, 84], elbow: [96, 92], hand: [90, 111], knee: [76, 111], foot: [80, 138] } },
  l2a: { hot: 'leg', frame: <>{post('M62 118V140M44 140H88')}{bench('M34 48L42 46 50 106H92V115H42Z')}{bench('M70 78H88V86H70Z')}</>,
    a: { head: [58, 42], shoulder: [54, 62], hip: [60, 99], elbow: [64, 80], hand: [78, 77], knee: [94, 99], foot: [124, 92] },
    b: { head: [58, 42], shoulder: [54, 62], hip: [60, 99], elbow: [64, 80], hand: [78, 77], knee: [94, 99], foot: [80, 126] } },
  l2b: { hot: 'leg', load: 'dumbbell',
    a: { ...stand, elbow: [84, 66], hand: [98, 54] },
    b: { head: [94, 53], shoulder: [84, 71], hip: [54, 104], elbow: [88, 92], hand: [102, 80], knee: [90, 106], foot: [80, 138] } },
  l3a: { hot: 'leg', frame: <>{post('M30 22L70 140M54 140H140')}{bench('M42 26L52 22 78 92 68 96Z')}{bench('M96 142L116 130 134 136V142Z')}</>,
    a: { head: [66, 30], shoulder: [68, 50], hip: [82, 86], elbow: [80, 66], hand: [72, 46], knee: [96, 108], foot: [106, 134] },
    b: { head: [62, 20], shoulder: [64, 40], hip: [78, 76], elbow: [76, 56], hand: [68, 36], knee: [94, 100], foot: [106, 128] } },
  l3b: { hot: 'leg', frame: <>{post('M30 22L70 140M54 140H140')}{bench('M42 26L52 22 78 92 68 96Z')}{bench('M96 142L116 130 134 136V142Z')}</>,
    a: { head: [66, 30], shoulder: [68, 50], hip: [82, 86], elbow: [80, 66], hand: [72, 46], knee: [96, 108], foot: [110, 130] },
    b: { head: [74, 52], shoulder: [76, 72], hip: [90, 108], elbow: [88, 88], hand: [80, 68], knee: [120, 104], foot: [110, 130] } },
  l4: { hot: 'leg', frame: bench('M98 112H140V142H98Z'),
    a: { head: [118, 58], shoulder: [100, 70], hip: [58, 90], elbow: [108, 90], hand: [112, 108], knee: [42, 112], foot: [24, 136], knee2: [82, 100], foot2: [70, 118] },
    b: { head: [118, 58], shoulder: [100, 70], hip: [58, 90], elbow: [108, 90], hand: [112, 108], knee: [84, 98], foot: [68, 114], knee2: [44, 112], foot2: [24, 136] } },
};
/** The phone asks for no motion. */
export const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const flip = (p: P): P => [160 - p[0], p[1]];
const line = (...p: readonly (P | undefined)[]) => `M${p.map((x) => `${x![0]} ${x![1]}`).join('L')}`;
const BEAT = { dur: '3.6s', repeatCount: 'indefinite', keyTimes: '0;.1;.4;.5;.95;1', calcMode: 'spline', keySplines: Array(5).fill('.4 0 .4 1').join(';') } as const;
const beat = (a: string, b: string) => [a, a, b, b, a, a].join(';');

/** The exercise itself, going from the first position to the second and back. The moving part is orange. */
export const MoveArt = ({ id }: { id: string }) => {
  const [still] = useState(calm);
  const m = MOVES[id];
  if (!m) return null;
  const limb = (joints: readonly Joint[], color: string, width: number, map: (p: P) => P = (p) => p) => {
    if (!joints.every((j) => m.a[j])) return null;
    const [a, b] = [m.a, m.b].map((pose) => line(...joints.map((j) => map(pose[j]!)))) as [string, string];
    return <><path d={still ? b : a} stroke={color} strokeWidth={width}>{!still && a !== b && <animate attributeName="d" values={beat(a, b)} {...BEAT} />}</path>{still && a !== b && <path d={a} stroke={color} strokeWidth={width} opacity=".3" />}</>;
  };
  const ride = (joint: Joint, art: ReactNode, map: (p: P) => P = (p) => p) => {
    const [a, b] = [map(m.a[joint]!).join(' '), map(m.b[joint]!).join(' ')];
    return <g transform={`translate(${still ? b : a})`}>{!still && a !== b && <animateTransform attributeName="transform" type="translate" values={beat(a, b)} {...BEAT} />}{art}</g>;
  };
  const dumbbell = <path d="M-14 -8H-7V-3H7V-8H14V8H7V3H-7V8H-14Z" fill={IRON} />;
  const grip = <path d="M0 -12V12" stroke={IRON} strokeWidth="8" strokeLinecap="round" />;
  const plate = <><circle r="15" fill={IRON} /><circle r="5" fill="#4A3D86" /></>;
  const [arm, leg] = [m.hot === 'arm' ? HOT : SKIN, m.hot === 'leg' ? HOT : SKIN];
  const origin = m.from ?? [84, 14];
  return (
    <svg viewBox="0 0 160 150" width="100%" height="230" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M8 143H152" stroke="#fff" strokeOpacity=".2" strokeWidth="4" strokeLinecap="round" />
      <Cut>{m.frame}</Cut>
      {m.load === 'cable' && <path d={line(origin, still ? m.b.hand : m.a.hand)} stroke={IRON} strokeWidth="2.5">{!still && <animate attributeName="d" values={beat(line(origin, m.a.hand), line(origin, m.b.hand))} {...BEAT} />}</path>}
      <Cut>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {m.a.foot2 && <g opacity=".6">{limb(['hip', 'knee2', 'foot2'], SKIN, 10)}</g>}
          {m.a.hand2 && <g opacity=".6">{limb(['shoulder', 'elbow2', 'hand2'], SKIN, 9)}</g>}
          {limb(['hip', 'knee', 'foot'], leg, 11)}{m.front && limb(['hip', 'knee', 'foot'], leg, 11, flip)}
          {limb(['shoulder', 'hip'], m.hot === 'core' ? HOT : '#fff', m.front ? 24 : 19)}
        </g>
        {ride('head', <circle r="11" fill={SKIN} />)}
        {m.load === 'barbell' && ride(m.at ?? 'hand', plate)}
        {m.sled && ride('foot', <path d="M-14 -20L20 14 26 8 -8 -26Z" fill={IRON} />)}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">{limb(['shoulder', 'elbow', 'hand'], arm, 9)}{m.front && limb(['shoulder', 'elbow', 'hand'], arm, 9, flip)}</g>
        {m.load === 'dumbbell' && ride('hand', dumbbell)}{m.load === 'dumbbell' && m.front && ride('hand', dumbbell, flip)}{m.load === 'handle' && ride('hand', grip)}{m.load === 'handle' && m.front && ride('hand', grip, flip)}
        {m.load === 'cable' && ride('hand', <path d="M-20 5Q-12 -2 0 -2T20 5" fill="none" stroke={IRON} strokeWidth="5" strokeLinecap="round" />)}
      </Cut>
    </svg>
  );
};

/** Half a muscle on a 140 by 250 body. The other half is its mirror. */
const HALF: Record<HowTo['view'], Partial<Record<Muscle, string>>> = {
  front: {
    Chest: 'M46 64Q56 56 68 60V84Q54 92 45 80Z', 'Front shoulders': 'M34 54Q44 48 50 56L42 70Q34 72 30 64Z', 'Side shoulders': 'M30 56Q38 48 44 54L36 74Q28 72 28 64Z',
    Biceps: 'M27 76L37 78 32 100 23 98Z', Core: 'M58 92H68V136Q60 134 57 120Z', Quads: 'M46 150H66L64 192H49Z', Glutes: 'M43 128Q47 124 50 130L48 148H44Z',
  },
  back: {
    'Upper back': 'M70 42L52 53Q58 72 69 84Z', Lats: 'M43 74L62 88 67 124 52 118Z', 'Rear shoulders': 'M32 54Q42 48 48 56L42 70Q32 72 30 64Z', Triceps: 'M26 76L36 78 31 102 22 100Z',
    'Lower back': 'M60 104L69 128V136H56Z', Glutes: 'M46 134Q58 130 69 138V156Q56 164 45 154Z', Hamstrings: 'M46 164Q56 166 66 160L63 200H50Z', Calves: 'M48 204Q56 200 64 204L60 232H51Z', Core: 'M46 116L52 120 55 132H46Z',
  },
};
const Body = () => (
  <Cut>
      <g fill="none" stroke="#7A4A5C" strokeLinecap="round"><path d="M37 62L24 102 18 138M103 62L116 102 122 138" strokeWidth="15" /><path d="M57 140L56 190 54 240M83 140L84 190 86 240" strokeWidth="23" /></g>
      <circle cx="70" cy="20" r="15" fill="#7A4A5C" /><path d="M62 30H78V48H62ZM40 52Q70 40 100 52L104 68 94 116 98 150H42L46 116 36 68Z" fill="#7A4A5C" />
    </Cut>
);
/** The body with the muscles that should work: orange does most of it, yellow helps. */
export const MuscleArt = ({ how }: { how: HowTo }) => {
  const half = (list: readonly Muscle[], fill: string) => list.map((x) => { const d = HALF[how.view][x]; return d && <g key={x} fill={fill}><path d={d} /><path d={d} transform="matrix(-1 0 0 1 140 0)" /></g>; });
  return (
    <svg viewBox="8 0 124 250" width="96" height="190" aria-hidden="true" style={{ flex: 'none' }}>
      <Body />
      {half(how.also, WARM)}{half(how.main, HOT)}
    </svg>
  );
};
export const Key = ({ main }: { main?: boolean }) => <i style={{ flex: 'none', width: 14, height: 14, borderRadius: 5, background: main ? HOT : WARM }} />;

/** Where on the body a number is taken: a pinch of skin, or a tape around. */
export type Spot = { view: HowTo['view']; x: number; y: number } & ({ turn: number } | { band: number });
export const SpotArt = ({ spot }: { spot: Spot }) => (
  <svg viewBox="8 0 124 250" width="110" height="222" aria-hidden="true" style={{ flex: 'none' }}>
    <Body />
    {spot.view === 'back' ? <path d="M70 56V132M50 74L60 92M90 74L80 92" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" /> : <g fill="#fff"><circle cx="65" cy="19" r="2" /><circle cx="75" cy="19" r="2" /><circle cx="70" cy="118" r="2" opacity=".6" /></g>}
    <g transform={`translate(${spot.x} ${spot.y})`}>
      {'band' in spot ? <path d={`M${-spot.band / 2} -2Q0 8 ${spot.band / 2} -2`} fill="none" stroke={HOT} strokeWidth="8" strokeLinecap="round" />
        : <><circle r="13" fill="#FFF6E3" /><rect x="-3.5" y="-9" width="7" height="18" rx="3.5" fill={HOT} transform={`rotate(${spot.turn})`} /></>}
    </g>
  </svg>
);
