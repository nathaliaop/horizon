import type { ReactNode } from 'react';
import type { Look } from '@/domain/game/hero';
import type { StoryArt } from '@/domain/game/story';
import { Hiker } from './climbers';
import { Cut, Ground, Moon, Stars, Sun } from './shapes';
import { FAR_SCENES } from './story-far';
import { Campfire, Cat, JACK, Hut, Lamp, Marks, Mate, Pine, Range, Tent, type Seen } from './story-parts';

const Refuge = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#3B3178" /><Stars at={[[40, 30], [96, 52], [150, 22], [262, 30], [336, 58]]} /><Range far="#5B4C9E" near="#33286B" snow="#D9CFF7" />
  <Ground d="M0 176C120 158 250 166 376 176V230H0Z" fill="#6B4E8E" />
  <Cut><path d="M262 78C252 62 276 54 266 34" stroke="#FAF8FF" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".75" /></Cut>
  <Hut x={250} y={192} wall="#A8623C" roof="#4E2A45" light="#FFE07A" door="#5E2E3B" /><Pine x={342} y={206} s={0.8} fill="#2B2560" /><Pine x={26} y={208} s={0.75} fill="#2B2560" />
  <Campfire x={136} y={196} s={1.05} /><Hiker look={look} x={88} y={182} s={0.8} /><Hiker look={JACK} x={180} y={182} s={0.8} />
</>;
const OldMap = () => <>
  <rect width="376" height="230" fill="#4A3A8C" /><circle cx="310" cy="48" r="22" fill="#FFCF5C" /><Range far="#6B5AB0" near="#33286B" snow="#CFC6F2" /><Ground d="M0 176C120 160 250 166 376 176V230H0Z" fill="#241A52" />
  <g transform="translate(64 34) rotate(-4 124 90)">
    <Cut><path d="M0 14L62 0 124 14 186 0 248 14V160L186 146 124 160 62 146 0 160Z" fill="#F6E3B8" /></Cut><path d="M62 0L124 14V160L62 146Z M186 0L248 14V160L186 146Z" fill="#E9CF98" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22 128L52 84 74 104 106 56 134 96 158 70 196 122" stroke="#9C7A4A" strokeWidth="4" /><path d="M24 142C60 126 84 140 112 122S160 118 226 100" stroke="#6B4FC0" strokeWidth="5" strokeDasharray="2 10" /><path d="M112 122C124 96 150 60 206 44" stroke="#D9405E" strokeWidth="5" strokeDasharray="2 10" /><path d="M200 36L214 50M214 36L200 50" stroke="#D9405E" strokeWidth="6" /></g>
  </g>
</>;
const STEPS = [[262, 208, -20], [246, 214, -16], [226, 218, -10], [208, 224, -10]] as const;
const Fog = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#5B6FA8" /><circle cx="300" cy="46" r="24" fill="#E8ECFA" /><Range far="#41508A" near="#33406F" snow="#CBD5F2" />
  <path d="M0 118C100 102 220 132 376 110V152C240 166 120 138 0 156Z" fill="#C6D0EE" opacity=".5" /><path d="M0 172C120 156 250 164 376 174V230H0Z" fill="#DCE3F6" />
  <Hut x={236} y={190} wall="#4A4270" roof="#2C2550" light="#FFD468" door="#16122E" /><Pine x={340} y={206} s={0.9} fill="#26345E" /><Pine x={24} y={206} s={0.8} fill="#26345E" />
  <g fill="#7F8FC2">{STEPS.map(([x, y, a]) => <ellipse key={x} cx={x} cy={y} rx="7" ry="3.6" transform={`rotate(${a} ${x} ${y})`} />)}</g>
  <Hiker look={look} x={92} y={184} s={0.82} /><path d="M0 164C140 150 240 178 376 162V184C240 196 120 172 0 186Z" fill="#fff" opacity=".35" />
</>;
const IceWall = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#A9DCF2" /><Sun x={66} y={48} r={22} /><Cut><path d="M-20 190L50 96 110 156 160 112 220 190Z" fill="#86B8DE" /></Cut>
  <Cut><path d="M190 240L206 150 228 118 222 70 258 28 300 40 390 0V240Z" fill="#4C9BD6" /></Cut><path d="M258 28L300 40 390 0V60L306 92 268 74Z" fill="#fff" /><path d="M228 118L262 136 250 190M306 92L296 150 330 190" stroke="#8CCBF0" strokeWidth="6" fill="none" strokeLinejoin="round" />
  <Ground d="M-5 198C100 184 200 190 381 200V240H-5Z" fill="#E9F5FC" />
  <path d="M150 170C186 168 198 126 214 92" stroke="#D9405E" strokeWidth="4" fill="none" strokeLinecap="round" />
  <Hiker look={JACK} x={138} y={184} s={0.8} /><Hiker look={look} x={206} y={104} s={0.62} />
</>;
const CatCamp = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#F9C9A0" /><Sun x={300} y={56} r={24} fill="#FFE9B8" /><Range far="#D98FA6" near="#9A5B8C" snow="#FFF3E4" /><Ground d="M0 172C120 160 250 166 376 174V230H0Z" fill="#FBEFE6" />
  <Tent x={312} y={190} s={0.9} fill="#4C8FE0" dark="#2F62A8" /><Mate id="jack" x={92} y={182} s={0.84} /><Hiker look={look} x={236} y={182} s={0.84} />
  <Cut><path d="M138 214C132 172 144 158 164 158S196 172 190 214Z" fill="#F0B13A" /><path d="M144 182H184V206H144Z" fill="#D9932A" /></Cut><Cat x={168} y={152} s={0.9} />
</>;
const NextCamp = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#2F2A6B" /><Moon x={320} y={46} s={0.7} /><Stars at={[[30, 40], [88, 24], [150, 48], [250, 26]]} /><Range far="#5B4C9E" near="#403482" snow="#D9CFF7" /><Ground d="M0 176C120 164 250 168 376 176V230H0Z" fill="#E4E0F6" />
  <Tent x={296} y={194} s={1.05} fill="#7C5BD0" dark="#54399C" /><Campfire x={196} y={200} s={1} /><Mate id="emma" x={240} y={184} s={0.84} /><Hiker look={look} x={112} y={184} s={0.84} /><Mate id="jack" x={58} y={186} s={0.8} /><Cat x={156} y={206} s={0.62} flip />
</>;
const Tale = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#234A6B" /><Stars at={[[36, 30], [110, 22], [206, 34], [330, 26]]} /><Range far="#3E7396" near="#2C5878" snow="#CDE6F2" /><Ground d="M0 168C120 156 250 162 376 170V230H0Z" fill="#DDF0F7" />
  <Marks x={188} y={204} s={0.95} c="#4C8FB0" /><Lamp x={210} y={150} s={0.8} /><Mate id="anna" x={250} y={166} s={0.84} /><Hiker look={look} x={122} y={166} s={0.84} /><Mate id="emma" x={66} y={168} s={0.78} /><Mate id="jack" x={318} y={170} s={0.78} />
</>;
const Radio = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#BFE0EE" /><Range far="#8DB8D6" near="#6A97BE" snow="#fff" /><Ground d="M0 170C120 158 250 164 376 172V230H0Z" fill="#F4FAFD" />
  <Cut><path d="M262 178L250 74" stroke="#7A5A3C" strokeWidth="6" strokeLinecap="round" /><rect x="196" y="136" width="104" height="66" rx="12" fill="#D9405E" /><rect x="206" y="148" width="42" height="42" rx="21" fill="#7E2238" /><rect x="258" y="150" width="32" height="14" rx="4" fill="#FFE9B8" /><circle cx="266" cy="182" r="7" fill="#FFCF5C" /><circle cx="284" cy="182" r="7" fill="#FFCF5C" /></Cut>
  <g fill="none" stroke="#D9405E" strokeWidth="5" strokeLinecap="round"><path d="M232 62C238 52 260 50 268 60" /><path d="M220 46C232 28 268 26 282 44" /></g><Hiker look={look} x={124} y={182} s={0.92} /><Cat x={336} y={198} s={0.7} />
</>;
const Storm = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#8C9CC4" /><Range far="#7284B2" near="#6474A4" snow="#C6D0EE" /><Ground d="M0 178C120 164 250 172 376 180V230H0Z" fill="#E8EDFA" />
  <Cut t="translate(300 62) rotate(38)"><path d="M0 -34L36 10H-36Z" fill="#7C5BD0" /></Cut><path d="M96 170C150 190 190 176 246 176" stroke="#D9405E" strokeWidth="4" fill="none" strokeLinecap="round" /><Hiker look={look} x={90} y={186} s={0.88} /><Mate id="jack" x={262} y={192} s={0.7} />
  <g stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7" fill="none"><path d="M-10 50C60 36 120 66 200 46" /><path d="M60 100C140 84 220 116 390 92" /><path d="M-10 146C80 128 150 160 250 138" /><path d="M220 24C270 14 320 34 390 18" /></g><path d="M0 206C120 190 250 214 376 198V230H0Z" fill="#fff" opacity=".55" />
</>;
const Door = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#7CC4E4" /><Cut><path d="M-10 -10H386V240H290L278 90 236 44H140L98 90 86 240H-10Z" fill="#3E8CBC" /></Cut><Cut><path d="M112 240L122 98 152 64H224L254 98 264 240Z" fill="#1F4A70" /></Cut>
  <Marks x={188} y={86} s={0.9} c="#FFD468" /><Cut><path d="M146 214V136C146 104 230 104 230 136V214Z" fill="#8A5230" /></Cut><path d="M174 116V214M202 116V214" stroke="#6B3C22" strokeWidth="4" /><path d="M146 214V136C146 104 230 104 230 136V214" stroke="#FFD468" strokeWidth="4" fill="none" opacity=".8" />
  <Ground d="M-5 206C100 196 250 200 381 208V240H-5Z" fill="#E9F5FC" /><Hiker look={look} x={118} y={190} s={0.8} /><Mate id="anna" x={270} y={190} s={0.8} /><Mate id="ryan" x={326} y={194} s={0.8} /><Cat x={226} y={208} s={0.6} />
</>;
const NAMES = [[30, 40, 54], [96, 40, 40], [30, 58, 38], [80, 58, 60], [30, 76, 60], [102, 76, 34], [30, 94, 44], [84, 94, 52]] as const;
const Keeper = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#2A5E86" /><Cut><path d="M-10 240V60C40 -20 336 -20 386 60V240H350V84C310 26 66 26 26 84V240Z" fill="#6FB6DA" /></Cut>
  <g stroke="#BFE4F4" strokeWidth="5" strokeLinecap="round" opacity=".8" transform="translate(66 18)">{NAMES.map(([x, y, w]) => <path key={`${x}${y}`} d={`M${x} ${y}h${w}`} />)}</g>
  <Cut><rect x="272" y="120" width="70" height="84" rx="10" fill="#5E3A3E" /><path d="M286 190V158C286 142 328 142 328 158V190Z" fill="#F0713A" /><path d="M296 190C296 172 306 172 308 160 316 172 320 176 318 190Z" fill="#FFD468" /></Cut>
  <Ground d="M-5 200H381V240H-5Z" fill="#7A5140" /><Lamp x={218} y={150} s={0.9} /><Mate id="daniel" x={246} y={172} s={0.88} /><Mate id="jack" x={156} y={172} s={0.86} /><Hiker look={look} x={94} y={174} s={0.84} /><Cat x={196} y={194} s={0.6} flip />
</>;
const Ridge = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#8FD3EE" /><Sun x={58} y={44} r={20} /><Cut><path d="M250 240L330 20 400 120V240Z" fill="#6A8FC0" /><path d="M330 20L308 80 326 70 340 84 362 66Z" fill="#fff" /></Cut><path d="M0 200C90 176 200 210 376 186V230H0Z" fill="#fff" opacity=".6" />
  <Cut><path d="M-10 156L70 140 150 146 230 128 310 134 386 118V136L300 176 220 162 150 206 80 170 -10 196Z" fill="#4A6A9C" /></Cut><path d="M-10 156L70 140 150 146 230 128 310 134 386 118" stroke="#fff" strokeWidth="9" fill="none" strokeLinejoin="round" />
  <path d="M250 98C216 118 190 122 164 120S110 124 60 116" stroke="#D9405E" strokeWidth="4" fill="none" strokeLinecap="round" /><Hiker look={look} x={256} y={112} s={0.62} /><Mate id="anna" x={186} y={118} s={0.58} /><Mate id="emma" x={128} y={124} s={0.58} /><Mate id="daniel" x={74} y={120} s={0.58} />
</>;
const LastNight = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#1F1A4E" /><Stars at={[[24, 34], [70, 62], [118, 26], [164, 58], [250, 18], [286, 52], [348, 30], [336, 84], [40, 100]]} /><path d="M-10 90C90 40 260 30 390 -6V30C270 60 110 74 -10 124Z" fill="#8C7FD6" opacity=".28" />
  <Cut><path d="M110 200L168 90 188 104 204 44 224 80 238 66 290 200Z" fill="#100D30" /></Cut><Ground d="M0 178C120 164 250 168 376 178V230H0Z" fill="#3E3580" /><Campfire x={188} y={204} s={1.05} />
  <Mate id="jack" x={36} y={186} s={0.74} /><Mate id="emma" x={84} y={184} s={0.74} /><Hiker look={look} x={134} y={184} s={0.78} /><Mate id="anna" x={242} y={184} s={0.74} /><Mate id="ryan" x={290} y={184} s={0.74} /><Mate id="daniel" x={338} y={186} s={0.74} /><Cat x={164} y={212} s={0.5} flip />
</>;
const Top = ({ look }: Seen) => <>
  <rect width="376" height="230" fill="#FFC27A" /><Sun x={188} y={96} r={52} fill="#FFF0C2" /><path d="M0 150C90 128 200 160 376 138V230H0Z" fill="#fff" opacity=".6" /><Cut><path d="M-20 240L40 150 90 190 140 160 220 240Z" fill="#E98A8A" /><path d="M200 240L280 156 320 186 396 140V240Z" fill="#E98A8A" /></Cut>
  <Cut><path d="M60 240L130 168 188 146 250 166 326 240Z" fill="#6B3F78" /><path d="M130 168L188 146 250 166 226 176 206 166 186 180 160 168Z" fill="#fff" /></Cut><path d="M228 130V72" stroke="#5E2E3B" strokeWidth="5" strokeLinecap="round" /><Cut><path d="M228 72L268 82 228 96Z" fill="#D9405E" /></Cut>
  <Mate id="jack" x={104} y={172} s={0.56} /><Mate id="emma" x={142} y={150} s={0.6} /><Hiker look={look} x={188} y={126} s={0.74} /><Mate id="anna" x={250} y={148} s={0.6} /><Mate id="ryan" x={286} y={172} s={0.56} /><Cat x={214} y={148} s={0.4} />
</>;
const SCENES: Record<StoryArt, (p: Seen) => ReactNode> = { ...FAR_SCENES, refuge: Refuge, map: OldMap, fog: Fog, wall: IceWall, cat: CatCamp, camp: NextCamp, tale: Tale, radio: Radio, storm: Storm, door: Door, keeper: Keeper, ridge: Ridge, stars: LastNight, top: Top };
export const StoryScene = ({ of, look }: { of: StoryArt; look: Look }) => { const Scene = SCENES[of]; return <svg className="scene" aria-hidden="true" viewBox="0 0 376 230"><Scene look={look} /></svg>; };

/** The die as a piece of cut paper. */
export const DieArt = ({ says, size = 44, pale, roll }: { says: string; size?: number; pale?: boolean; roll?: boolean }) => (
  <svg className={roll ? 'rolling' : undefined} aria-hidden="true" width={size} height={size} viewBox="-25 -25 50 50" style={{ flex: 'none' }}>
    <Cut><path d="M0 -22L19 -11V11L0 22 -19 11V-11Z" fill={pale ? '#FAF8FF' : '#FFCF5C'} /></Cut>
    <path d="M0 -22L12 5H-12ZM12 5L19 11M-12 5L-19 11M0 22V5M12 5L19 -11M-12 5L-19 -11" fill="none" stroke="#3A2560" strokeOpacity=".16" strokeWidth="1.5" />
    <text y="6" textAnchor="middle" fontFamily="var(--display)" fontSize="16" fill="#3A2560">{says}</text>
  </svg>
);
