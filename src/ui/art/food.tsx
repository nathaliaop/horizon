import { blob, Cut } from './shapes';

const Wheat = ({ x, y, a }: { x: number; y: number; a: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <Cut>
      <path d="M-1.5 60V-30H1.5V60Z" fill="#C96A1E" />
      {[-30, -16, -2, 12].map((v) => <g key={v} fill="#F0893A"><ellipse cx="-8" cy={v} rx="6" ry="10" transform={`rotate(-28 -8 ${v})`} /><ellipse cx="8" cy={v} rx="6" ry="10" transform={`rotate(28 8 ${v})`} /></g>)}
      <ellipse cx="0" cy="-42" rx="6" ry="11" fill="#F0893A" />
    </Cut>
  </g>
);
export const MacroArt = {
  protein: <><Cut><path d={blob(118, 138, 50, 36, 3)} fill="#fff" /></Cut><Cut><circle cx="112" cy="134" r="17" fill="#FFCF5C" /></Cut></>,
  carbs: <><Wheat x={108} y={160} a={-18} /><Wheat x={142} y={156} a={12} /></>,
  fat: (
    <g transform="translate(128 142) rotate(24) scale(.86)">
      <Cut><path d="M0 -44C18 -44 20 -20 30 -4C44 20 26 44 0 44S-44 20 -30 -4C-20 -20 -18 -44 0 -44Z" fill="#2C8049" /></Cut>
      <path d="M0 -36C12 -36 14 -16 23 0C34 20 20 36 0 36S-34 20 -23 0C-14 -16 -12 -36 0 -36Z" fill="#DDF1B8" /><Cut><circle cx="0" cy="13" r="14" fill="#F0893A" /></Cut>
    </g>
  ),
  sugar: (
    <g transform="translate(116 130) rotate(-16) scale(.92)">
      <Cut><path d="M-24 0L-50 -19 -46 0 -50 19Z" fill="#7C5BD0" /></Cut><Cut><path d="M24 0L50 -19 46 0 50 19Z" fill="#7C5BD0" /></Cut>
      <Cut><circle r="28" fill="#E4578C" /></Cut>
      <path d="M-14 -23C-22 -9 -22 9 -14 23M0 -28C-6 -10 -6 10 0 28M14 -24C10 -9 10 9 14 24" fill="none" stroke="#fff" strokeWidth="5.5" />
    </g>
  ),
};
