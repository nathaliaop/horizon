import type { ReactNode } from 'react';

/** Shared paper shapes. Every group casts the same soft shadow, like cut card. */
export const Cut = ({ children, up, t }: { children: ReactNode; up?: boolean; t?: string }) => (
  <g className={up ? 'cut-up' : 'cut'} transform={t}>{children}</g>
);
const f = (n: number) => +n.toFixed(1);

export const blob = (cx: number, cy: number, rx: number, ry: number, seed: number): string => {
  const n = 8;
  const p = Array.from({ length: n }, (_, i): [number, number] => {
    const a = (i / n) * 6.283;
    const k = 1 + 0.045 * Math.sin(i * 2.7 + seed * 1.9) + 0.025 * Math.cos(i * 4.1 + seed);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  const at = (i: number) => p[(i + n) % n] as [number, number];
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, q, z] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (q[0] - a[0]) / 5.4)} ${f(b[1] + (q[1] - a[1]) / 5.4)} ${f(q[0] - (z[0] - b[0]) / 5.4)} ${f(q[1] - (z[1] - b[1]) / 5.4)} ${f(q[0])} ${f(q[1])}`;
  }
  return `${d}Z`;
};

export const Peak = ({ x, y, w, base, fill, snow }: { x: number; y: number; w: number; base: number; fill: string; snow?: string | undefined }) => {
  const h = base - y;
  return (
    <Cut>
      <path fill={fill} d={`M${x - w} ${base}L${f(x - w * 0.45)} ${f(y + h * 0.42)} ${x} ${y} ${f(x + w * 0.5)} ${f(y + h * 0.46)} ${x + w} ${base}Z`} />
      {snow && <path fill={snow} d={`M${f(x - w * 0.27)} ${f(y + h * 0.25)}L${x} ${y}L${f(x + w * 0.27)} ${f(y + h * 0.25)}l${f(-w * 0.12)} ${f(h * 0.07)} ${f(-w * 0.12)} ${f(-h * 0.07)} ${f(-w * 0.06)} ${f(h * 0.1)} ${f(-w * 0.12)} ${f(-h * 0.08)}z`} />}
    </Cut>
  );
};
export const Sun = ({ x, y, r, fill = '#FFD98A' }: { x: number; y: number; r: number; fill?: string }) => (
  <circle cx={x} cy={y} r={r} fill={fill} style={{ filter: `drop-shadow(0 0 8px ${fill})` }} />
);
export const Cloud = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <Cut t={`translate(${x} ${y}) scale(${s})`}><path fill="#fff" d="M0 0q2 -14 18 -12q8 -16 26 -8q16 -6 20 8q14 0 14 12z" /></Cut>
);
export const Moon = ({ x, y, s, fill = '#FFCF5C' }: { x: number; y: number; s: number; fill?: string }) => (
  <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M0 0a20 20 0 1 0 17 29a16 16 0 1 1 -17 -29z" fill={fill} /></Cut>
);
export const Stars = ({ at }: { at: readonly (readonly [number, number])[] }) => (
  <>{at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.6} fill="#FAF8FF" />)}</>
);
export const Leaf = ({ x, y, a, s, fill, vein }: { x: number; y: number; a: number; s: number; fill: string; vein: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M0 0C16 -26 52 -26 78 0C52 24 16 24 0 0Z" fill={fill} />
    <path d="M4 0H66M22 0l12 -9M22 0l12 9M42 0l11 -8M42 0l11 8" stroke={vein} strokeWidth="2" fill="none" />
  </g>
);
export const Flag = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <Cut>
    <path d={`M${x} ${y}V${y - 34}H${x + 3}V${y}Z`} fill="#2C2154" />
    <path d={`M${x + 3} ${y - 34}L${x + 27} ${y - 25} ${x + 3} ${y - 16}Z`} fill={fill} />
  </Cut>
);
export const Ground = ({ d, fill }: { d: string; fill: string }) => <Cut up><path d={d} fill={fill} /></Cut>;

export const Bowl = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut>
      <Leaf x={-66} y={4} a={-78} s={1.2} fill="#6DB65B" vein="#2C8049" /><Leaf x={-40} y={8} a={-100} s={1.25} fill="#2C8049" vein="#A9D67E" />
      <Leaf x={70} y={4} a={-104} s={1.2} fill="#6DB65B" vein="#2C8049" /><Leaf x={44} y={6} a={-74} s={1.2} fill="#2C8049" vein="#A9D67E" />
    </Cut>
    <Cut>
      <path d="M6 10L-4 -78Q6 -92 16 -78L22 10Z" fill="#F59A3C" />
      <path d="M-2 -60h9M4 -40h10M2 -24h7" stroke="#D97A1E" strokeWidth="2.5" />
      <path d="M4 -84l-9 -18 11 8 4 -15 5 15 11 -7 -9 17z" fill="#2C8049" />
    </Cut>
    <Cut>
      <circle cx="-30" cy="-12" r="27" fill="#FFD451" /><circle cx="-30" cy="-12" r="19" fill="#F8FCF0" /><circle cx="-30" cy="-12" r="10" fill="#FFD451" />
      <circle cx="44" cy="-10" r="25" fill="#E4513F" />
      <path d="M44 -34l-9 -4M44 -34l9 -5M44 -34v-9" stroke="#1D6443" strokeWidth="4" strokeLinecap="round" />
    </Cut>
    <Cut><Leaf x={-12} y={8} a={-52} s={0.72} fill="#A9D67E" vein="#2C8049" /><Leaf x={12} y={10} a={-118} s={0.72} fill="#2C8049" vein="#A9D67E" /></Cut>
    <Cut>
      <path d="M-89 0Q0 20 89 0C89 62 51 90 0 90S-89 62 -89 0Z" fill="#F8FCF0" />
      <path d="M-83 26Q0 44 83 26Q80 38 74 48Q0 64 -74 48Q-80 38 -83 26Z" fill="#A9D67E" />
    </Cut>
  </g>
);
export const Bell = ({ x, y, s, a = 0, plate, bar }: { x: number; y: number; s: number; a?: number; plate: string; bar: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <Cut>
      <rect x="-40" y="-5" width="80" height="10" fill={bar} />
      {[-46, 30].map((v) => <rect key={v} x={v} y="-26" width="16" height="52" rx="6" fill={plate} />)}
      {[-56, 45].map((v) => <rect key={v} x={v} y="-17" width="11" height="34" rx="5" fill={plate} />)}
    </Cut>
  </g>
);
export const Pill = ({ x, y, a, left, right }: { x: number; y: number; a: number; left: string; right: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <Cut><path d="M0 -13H-18A13 13 0 0 0 -18 13H0Z" fill={left} /><path d="M0 -13H18A13 13 0 0 1 18 13H0Z" fill={right} /></Cut>
  </g>
);
export const Can = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) rotate(10) scale(${s})`}>
    <Cut><path d="M-24 -40H24L28 -32V34L22 42H-22L-28 34V-32Z" fill="#6B4FC0" /></Cut>
    <path d="M4 -24L-12 6H0L-6 28 14 -4H2L8 -24Z" fill="#FFCF5C" /><path d="M-24 -40H24" stroke="#fff" strokeWidth="5" />
  </g>
);
/** Small paper drinks for the buttons that log them. */
const DRINKS = {
  glass: <><path d="M27 40L35 3L41 1" fill="none" stroke="#E4578C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><Cut><path d="M9 12H37L34 45H12Z" fill="#DDF2FB" fillOpacity=".85" /></Cut><path d="M10 22H36L34 45H12Z" fill="#3F9BD4" opacity=".9" /><g fill="#fff"><circle cx="19" cy="33" r="2.5" /><circle cx="26" cy="38" r="2" /><circle cx="25" cy="28" r="1.7" /></g></>,
  bottle: <><Cut><path d="M20 8V4H28V8" fill="#E4578C" stroke="#E4578C" strokeWidth="3" strokeLinejoin="round" /><path d="M13 17H35V25L32 30L35 35V43C35 45 34 46 32 46H16C14 46 13 45 13 43V35L16 30L13 25Z" fill="#3F9BD4" /></Cut><path d="M13 17C13 11 17 8 24 8S35 11 35 17Z" fill="#2A2A66" /><path d="M19 38H29M19 42H25" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></>,
  can: <g transform="translate(24 24) rotate(8) scale(.5)"><Cut><path d="M-24 -40H24L28 -32V34L22 42H-22L-28 34V-32Z" fill="#6B4FC0" /></Cut><path d="M4 -24L-12 6H0L-6 28 14 -4H2L8 -24Z" fill="#FFCF5C" /><path d="M-23 -38H23" stroke="#B9B2D9" strokeWidth="7" /></g>,
} as const;
export const Drink = ({ of, size }: { of: keyof typeof DRINKS; size: number }) => <svg aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" style={{ flex: 'none', overflow: 'visible' }}>{DRINKS[of]}</svg>;
export const BigBolt = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) rotate(8) scale(${s})`}><Cut><path d="M14 -52L-34 10H-5L-16 52 34 -14H4L20 -52Z" fill="#F07A2B" /></Cut></g>
);
export const Drop = ({ x, y, s, fill = '#3E93C8' }: { x: number; y: number; s: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut><path d="M0 -44C20 -16 30 -4 30 14A30 30 0 0 1 -30 14C-30 -4 -20 -16 0 -44Z" fill={fill} /></Cut>
    <path d="M-18 16A18 18 0 0 0 -2 32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
  </g>
);
export const Heart = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut><path d="M0 32C-32 10 -42 -8 -34 -22C-26 -34 -8 -32 0 -18C8 -32 26 -34 34 -22C42 -8 32 10 0 32Z" fill={fill} /></Cut>
    <path d="M-30 -4H-12L-4 -16 4 8 10 -4H30" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
export const Bolt = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M8 -32L-20 6H-2L-10 34 20 -8H2Z" fill="#FFCF5C" /></Cut>
);
export const Flame = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Cut><path d="M0 -42C10 -26 30 -14 28 10C26 28 12 36 0 36S-28 26 -28 8C-28 -4 -18 -8 -16 -20C-8 -16 -4 -26 0 -42Z" fill="#F0693C" /></Cut>
    <Cut><path d="M2 -12C8 -2 16 4 14 16C12 26 6 30 0 30S-14 24 -13 14C-12 6 0 2 2 -12Z" fill="#FFCF5C" /></Cut>
  </g>
);
export const Mount = ({ far, near, ground, flag }: { far: string; near: string; ground: string; flag?: string }) => (
  <>
    <Peak x={92} y={112} w={60} base={190} fill={far} /><Peak x={138} y={76} w={66} base={190} fill={near} snow="#fff" />
    <Ground d="M-5 146L80 134 178 148V190H-5Z" fill={ground} />{flag && <Flag x={138} y={78} fill={flag} />}
  </>
);
