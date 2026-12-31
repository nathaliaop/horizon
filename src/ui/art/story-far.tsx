import type { ReactNode } from 'react';
import type { Look } from '@/domain/game/hero';
import type { StoryArt } from '@/domain/game/story';
import { Hiker } from './climbers';
import { Cloud, Cut, Ground, Moon, Stars, Sun } from './shapes';
import { Campfire, Cat, Hut, Lamp, Mate, Pine, Range, type Seen } from './story-parts';

/** Pictures of chapters 2 to 4: the Alps, Japan and Minas. 376 × 230. */
const INES: Look = { skin: 'Light', hair: 'Grey', style: 'Long', jacket: 'Purple' };
const MARTA: Look = { skin: 'Fair', hair: 'Grey', style: 'Bun', jacket: 'Green' };
const UME: Look = { skin: 'Light', hair: 'Grey', style: 'Bun', jacket: 'Orange' };
const DALVA: Look = { skin: 'Brown', hair: 'Grey', style: 'Bun', jacket: 'Yellow' };
const Sky = ({ fill }: { fill: string }) => <rect width="376" height="230" fill={fill} />;
const Glow = ({ at, r = 9 }: { at: readonly (readonly [number, number])[]; r?: number }) => <>{at.map(([x, y]) => <g key={`${x} ${y}`}><circle cx={x} cy={y} r={r * 2} fill="#FFD468" opacity=".22" /><circle cx={x} cy={y} r={r / 2} fill="#FFD468" /></g>)}</>;
const Lantern = ({ x, y, s, fill = '#E8574F' }: { x: number; y: number; s: number; fill?: string }) => <><circle cx={x} cy={y} r={34 * s} fill="#FFD468" opacity=".2" /><Cut t={`translate(${x} ${y}) scale(${s})`}><rect x="-9" y="-25" width="18" height="6" fill="#2C2154" /><ellipse rx="18" ry="20" fill={fill} /><path d="M-17 -7H17M-17 7H17" stroke="#FFD468" strokeWidth="3" opacity=".7" /><rect x="-9" y="19" width="18" height="6" fill="#2C2154" /></Cut></>;
const Cafe = ({ x, y }: { x: number; y: number }) => <Cut t={`translate(${x} ${y})`}><path d="M-12 -14H10V4C10 12 -12 12 -12 4Z" fill="#fff" /><path d="M10 -10C20 -10 20 2 9 2" stroke="#fff" strokeWidth="4" fill="none" /></Cut>;

const Train = ({ look }: Seen) => <>
  <Sky fill="#6B3F4E" /><Cut><rect x="26" y="22" width="324" height="104" rx="14" fill="#2F2A6B" /></Cut>
  <svg x="26" y="22" width="324" height="104" viewBox="26 22 324 104"><Moon x={300} y={36} s={0.6} /><Stars at={[[60, 40], [120, 34], [200, 44], [256, 32]]} /><g transform="translate(0 -40)"><Range far="#5B4C9E" near="#403482" snow="#D9CFF7" /></g><Glow r={5} at={[[90, 116], [150, 120], [236, 118]]} /></svg>
  <path d="M188 22V126" stroke="#8A5664" strokeWidth="10" /><Ground d="M-5 178H381V240H-5Z" fill="#9A4F5C" /><Hiker look={look} x={70} y={172} s={0.94} /><Mate id="daniel" x={132} y={172} s={0.94} /><Mate id="jack" x={250} y={172} s={0.94} /><Mate id="emma" x={312} y={172} s={0.94} /><Lamp x={190} y={56} s={0.8} /><Cat x={252} y={196} s={0.6} />
</>;
const Cable = ({ look }: Seen) => <>
  <Sky fill="#A9DCF2" /><Cloud x={30} y={56} s={0.9} /><Cloud x={286} y={34} s={0.7} /><Range far="#86B8DE" near="#5C93C4" snow="#fff" /><path d="M-10 26L386 66" stroke="#2C2154" strokeWidth="4" />
  <Cut><path d="M188 48V74" stroke="#2C2154" strokeWidth="6" /><rect x="112" y="72" width="152" height="104" rx="18" fill="#D9405E" /><rect x="124" y="86" width="128" height="50" rx="8" fill="#DDF2FB" /></Cut>
  <svg x="124" y="86" width="128" height="50" viewBox="124 86 128 50"><Mate id="tom" x={150} y={158} s={0.74} /><Hiker look={look} x={190} y={158} s={0.74} /><Mate id="ryan" x={228} y={158} s={0.74} /></svg><path d="M112 148H264" stroke="#fff" strokeWidth="6" />
</>;
const Village = ({ look }: Seen) => <>
  <Sky fill="#BFE0EE" /><Range far="#8DB8D6" near="#6A97BE" snow="#fff" /><Hut x={74} y={176} wall="#A8623C" roof="#6B3C2A" light="#FFE07A" door="#5E2E3B" /><Hut x={302} y={176} wall="#C98A52" roof="#7A3B34" light="#FFE07A" door="#5E2E3B" />
  <Cut><rect x="166" y="82" width="44" height="100" fill="#F6E9D8" /><path d="M160 86L188 26L216 86Z" fill="#4A6A9C" /><circle cx="188" cy="104" r="9" fill="#2C2154" /></Cut><Ground d="M0 178C120 168 250 170 376 178V230H0Z" fill="#8CC48A" />
  <Cut><path d="M218 206L262 190V214H218Z" fill="#FFCF5C" /></Cut><g fill="#D9932A"><circle cx="234" cy="207" r="3.5" /><circle cx="250" cy="203" r="4" /></g><Hiker look={look} x={150} y={190} s={0.84} /><Mate id="tom" x={106} y={192} s={0.84} /><Mate id="anna" x={310} y={194} s={0.8} />
</>;
const Lake = ({ look }: Seen) => <>
  <Sky fill="#1F1A4E" /><Moon x={300} y={30} s={0.8} /><Stars at={[[30, 30], [96, 48], [160, 22], [232, 40], [350, 70]]} /><Range far="#3E3580" near="#2C2768" snow="#A79BE0" /><Ground d="M0 146H376V230H0Z" fill="#2F6A9A" /><path d="M30 168H120M230 160H330M60 206H150M250 200H350" stroke="#6FB6DA" strokeWidth="4" strokeLinecap="round" opacity=".5" />
  <Cut><rect x="196" y="116" width="34" height="50" fill="#D8CFE8" /><path d="M190 118L213 86L236 118Z" fill="#7A6CB0" /><path d="M206 146V134C206 126 220 126 220 134V146Z" fill="#1F1A4E" /></Cut><ellipse cx="213" cy="168" rx="38" ry="6" fill="#CDE6F2" opacity=".7" />
  <Ground d="M-5 206C70 178 120 210 180 240H-5Z" fill="#E4E0F6" /><Hiker look={look} x={54} y={192} s={0.86} /><Mate id="daniel" x={104} y={202} s={0.82} /><Lamp x={78} y={170} s={0.7} />
</>;
const Glacier = ({ look }: Seen) => <>
  <Sky fill="#CDE9F6" /><Range far="#9CC9E6" near="#6FAEDA" snow="#fff" /><Ground d="M-5 120C100 104 260 112 381 122V240H-5Z" fill="#F4FAFD" /><Cut><path d="M150 112L176 150 160 190 186 240H262L240 186 258 146 232 110Z" fill="#2A72A8" /></Cut><path d="M168 116L190 152 176 190 196 240H226L214 186 226 148 214 114Z" fill="#174A74" />
  <path d="M112 126C140 118 170 122 200 172" stroke="#D9405E" strokeWidth="4" fill="none" /><Hiker look={look} x={100} y={134} s={0.9} /><Mate id="jack" x={52} y={140} s={0.86} /><Mate id="emma" x={204} y={204} s={0.66} />
</>;
const Tunnel = ({ look }: Seen) => <>
  <Sky fill="#2A2038" /><Cut><path d="M20 240V110C20 20 356 20 356 110V240Z" fill="#6B4A3E" /></Cut><Cut><path d="M80 240V120C80 52 296 52 296 120V240Z" fill="#43303A" /></Cut><Cut><path d="M138 240V130C138 88 238 88 238 130V240Z" fill="#1A1428" /></Cut>
  <path d="M80 118H296M100 118V240M276 118V240" stroke="#A8764A" strokeWidth="10" strokeLinecap="round" /><Ground d="M-5 204H381V240H-5Z" fill="#54393A" /><Lamp x={188} y={156} s={1.05} /><Hiker look={look} x={222} y={194} s={0.9} /><Mate id="tom" x={150} y={194} s={0.9} /><Mate id="ryan" x={96} y={200} s={0.84} /><Cat x={278} y={208} s={0.62} flip />
</>;
const Drowned = ({ look }: Seen) => <>
  <Sky fill="#123A5C" /><Cut><path d="M100 -10H276C290 60 316 90 330 126H46C60 90 86 60 100 -10Z" fill="#C98A3C" /></Cut><path d="M54 110H322" stroke="#F0B95C" strokeWidth="7" /><path d="M74 126C90 80 110 50 118 0H258C266 50 286 80 302 126Z" fill="#6B4320" opacity=".55" />
  <circle cx="188" cy="104" r="62" fill="#FFD468" opacity=".22" /><circle cx="188" cy="104" r="34" fill="#FFD468" opacity=".32" /><Campfire x={188} y={108} s={0.6} /><Hiker look={look} x={122} y={180} s={0.96} /><Mate id="anna" x={250} y={180} s={0.96} /><Mate id="ryan" x={302} y={186} s={0.88} /><Ground d="M-10 176Q20 164 48 176T106 176 164 176 222 176 280 176 338 176 396 176V240H-10Z" fill="#2F7FB0" /><path d="M20 204H90M160 212H250M296 202H350" stroke="#7CC4E4" strokeWidth="4" strokeLinecap="round" opacity=".6" />
</>;
const Lakelight = ({ look }: Seen) => <>
  <Sky fill="#2A2166" /><Stars at={[[30, 26], [90, 44], [150, 18], [250, 34], [336, 22]]} /><Range far="#4A3F92" near="#362D78" snow="#B9A5EA" /><Glow at={[[20, 140], [56, 134], [92, 142], [128, 136], [262, 136], [298, 142], [332, 134], [360, 142]]} /><Ground d="M0 152H376V230H0Z" fill="#2F6A9A" /><Glow r={6} at={[[30, 172], [76, 180], [120, 172], [272, 176], [320, 184], [356, 172]]} />
  <Cut><rect x="172" y="112" width="34" height="56" fill="#D8CFE8" /><path d="M166 114L189 82L212 114Z" fill="#7A6CB0" /></Cut><Lamp x={189} y={142} s={0.8} /><Cut><path d="M212 190H318L300 214H230Z" fill="#A8623C" /></Cut><Hiker look={look} x={244} y={184} s={0.8} /><Hiker look={MARTA} x={286} y={184} s={0.8} />
</>;
const Gate = ({ x, y, s }: { x: number; y: number; s: number }) => <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M-44 0V-96M44 0V-96" stroke="#E4513F" strokeWidth="13" /><path d="M-60 -76H60" stroke="#E4513F" strokeWidth="9" /><path d="M-74 -108Q0 -92 74 -108L70 -92Q0 -78 -70 -92Z" fill="#2C2154" /></Cut>;
const Torii = ({ look }: Seen) => <>
  <Sky fill="#3A2F6E" /><Moon x={312} y={26} s={0.8} /><Stars at={[[30, 30], [80, 54], [140, 22], [250, 30]]} /><Pine x={30} y={196} s={1.3} fill="#1F3A46" /><Pine x={350} y={200} s={1.4} fill="#1F3A46" /><Ground d="M0 168C120 150 250 150 376 168V230H0Z" fill="#28524E" /><path d="M160 156H216L266 240H110Z" fill="#C9B79A" />
  <Gate x={188} y={160} s={0.55} /><Gate x={188} y={178} s={0.85} /><Gate x={188} y={212} s={1.3} /><Hiker look={look} x={166} y={206} s={0.76} /><Mate id="anna" x={208} y={206} s={0.76} /><Cat x={284} y={214} s={0.6} /><Lantern x={64} y={176} s={0.7} /><Lantern x={326} y={176} s={0.7} />
</>;
const Buck = ({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) => <Cut t={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M-22 -16V16M-12 -14V16M14 -14V16M23 -16V16" stroke="#8A5230" strokeWidth="6" strokeLinecap="round" /><ellipse cx="0" cy="-22" rx="30" ry="15" fill="#B9733F" /><path d="M18 -28L34 -54L46 -44L30 -16Z" fill="#B9733F" /><ellipse cx="44" cy="-54" rx="14" ry="9" fill="#B9733F" /><path d="M36 -62L28 -84M32 -74L22 -78M42 -62L46 -84M44 -74L54 -80" stroke="#6B3C22" strokeWidth="4" strokeLinecap="round" /><circle cx="48" cy="-56" r="2" fill="#2C2154" /><g fill="#F6E3B8"><circle cx="-12" cy="-26" r="3" /><circle cx="0" cy="-20" r="3" /><circle cx="10" cy="-28" r="3" /></g></Cut>;
const Deer = ({ look }: Seen) => <>
  <Sky fill="#F9D9C0" /><Sun x={316} y={48} r={22} fill="#FFF0C2" /><Cut><path d="M-20 170C40 110 90 130 130 150C190 100 280 110 400 160V240H-20Z" fill="#F2A7A0" /></Cut><Ground d="M0 172C120 160 250 164 376 174V230H0Z" fill="#8CC48A" />
  <g fill="#F49BB5"><circle cx="40" cy="64" r="26" /><circle cx="72" cy="52" r="30" /><circle cx="100" cy="74" r="22" /></g><path d="M66 176C74 140 66 110 72 78" stroke="#6B3C22" strokeWidth="10" fill="none" /><Hiker look={look} x={166} y={184} s={0.94} /><Buck x={250} y={194} s={0.95} flip /><Buck x={326} y={206} s={0.8} flip /><Buck x={104} y={208} s={0.66} /><Mate id="jack" x={36} y={196} s={0.8} />
</>;
const Room = ({ children }: { children?: ReactNode }) => <><Sky fill="#D9B98A" /><Cut><rect x="24" y="16" width="328" height="146" fill="#F6EAD2" /></Cut><path d="M24 64H352M24 114H352M106 16V162M188 16V162M270 16V162" stroke="#A8764A" strokeWidth="4" />{children}<Ground d="M-5 162H381V240H-5Z" fill="#B7B76A" /><path d="M-5 196H381M120 162L96 240M256 162L280 240" stroke="#8C8C4A" strokeWidth="3" /></>;
const Tearoom = ({ look }: Seen) => <>
  <Room><Cut><rect x="106" y="16" width="164" height="146" fill="#A5DCC8" /></Cut><g fill="#3FA08A"><circle cx="140" cy="120" r="26" /><circle cx="180" cy="134" r="22" /><circle cx="236" cy="122" r="28" /></g></Room>
  <Cut><rect x="146" y="188" width="84" height="12" rx="4" fill="#6B3C22" /><path d="M154 198V214M222 198V214" stroke="#6B3C22" strokeWidth="6" /></Cut><Cafe x={170} y={180} /><Cafe x={210} y={180} /><Hiker look={UME} x={266} y={190} s={0.94} /><Hiker look={look} x={108} y={190} s={0.94} /><Mate id="emma" x={52} y={194} s={0.86} /><Lantern x={322} y={52} s={0.8} fill="#F6CE7C" />
</>;
const Lanterns = ({ look }: Seen) => <>
  <Sky fill="#2F2350" /><Cut><path d="M-10 200V70L60 36L130 70V200Z" fill="#54344E" /></Cut><Cut><path d="M246 200V64L316 30L390 64V200Z" fill="#54344E" /></Cut><path d="M-10 74L60 38L130 74M246 68L316 32L390 68" stroke="#2C2154" strokeWidth="11" fill="none" /><rect x="22" y="96" width="70" height="60" fill="#FFD468" opacity=".85" /><rect x="284" y="92" width="62" height="62" fill="#FFD468" opacity=".85" />
  <path d="M100 40Q188 92 284 38" stroke="#8A5664" strokeWidth="3" fill="none" /><Lantern x={132} y={72} s={0.8} /><Lantern x={174} y={86} s={0.9} fill="#F0803C" /><Lantern x={218} y={82} s={0.85} /><Lantern x={256} y={68} s={0.75} fill="#F6CE7C" /><Ground d="M0 186C120 178 250 178 376 188V230H0Z" fill="#7A5A78" /><Hiker look={look} x={166} y={194} s={0.92} /><Hiker look={UME} x={214} y={194} s={0.9} /><Mate id="tom" x={300} y={200} s={0.84} /><Mate id="daniel" x={88} y={200} s={0.84} />
</>;
const Onsen = ({ look }: Seen) => <>
  <Sky fill="#C9D3EE" /><Range far="#A3B2DA" near="#7F93C8" snow="#fff" /><Ground d="M0 146C120 132 250 136 376 148V230H0Z" fill="#fff" /><Cut><path d="M50 172C90 144 290 144 330 172C350 204 280 226 188 226S26 204 50 172Z" fill="#8A7FA8" /></Cut><svg x="0" y="0" width="376" height="188" viewBox="0 0 376 188"><Hiker look={look} x={120} y={226} s={1.02} /><Mate id="jack" x={176} y={228} s={1.02} /><Mate id="tom" x={234} y={226} s={1.02} /></svg><path d="M64 184C100 166 280 166 316 184C330 206 270 218 188 218S50 206 64 184Z" fill="#6FC2D0" />
  <g stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".75"><path d="M90 130C80 116 100 106 90 90" /><path d="M150 116C140 102 160 92 150 76" /><path d="M262 120C252 106 272 96 262 80" /></g><Cut t="translate(334 150)"><circle cx="0" cy="8" r="17" fill="#A8764A" /><circle cx="0" cy="-14" r="13" fill="#A8764A" /><circle cx="0" cy="-12" r="8" fill="#F2A7A0" /></Cut><g fill="#2C2154"><circle cx="331" cy="137" r="1.8" /><circle cx="337" cy="137" r="1.8" /></g>
</>;
const Inn = ({ look }: Seen) => <>
  <Sky fill="#1D1838" /><Cut><path d="M0 0H376V230H0Z" fill="#3A2C4E" /></Cut><Cut><path d="M112 34H264V170H112Z" fill="#251C3C" /></Cut><path d="M0 0L112 34M376 0L264 34M0 230L112 170M376 230L264 170" stroke="#6B4A5E" strokeWidth="6" /><path d="M112 170H264L376 230H0Z" fill="#8A5E48" /><path d="M140 170L70 230M188 170V230M236 170L306 230" stroke="#5E3A3E" strokeWidth="4" />
  <path d="M20 40L84 54V176L20 206ZM356 40L292 54V176L356 206Z" fill="#F6CE7C" opacity=".4" /><path d="M52 47V191M20 122L84 114M324 47V191M356 122L292 114" stroke="#6B4A5E" strokeWidth="4" /><path d="M172 166C166 130 170 108 188 108S210 130 204 166Z" fill="#0F0B22" /><circle cx="188" cy="100" r="12" fill="#0F0B22" /><Hiker look={look} x={108} y={204} s={0.96} /><Lamp x={148} y={174} s={0.7} /><Mate id="jack" x={58} y={212} s={0.9} />
</>;
const Bamboo = ({ look }: Seen) => <>
  <Sky fill="#BFE6B0" /><g stroke="#8CC48A" strokeWidth="12">{[16, 70, 134, 190, 258, 318, 362].map((x) => <path key={x} d={`M${x} -5V200`} />)}</g><Ground d="M0 180C120 168 250 172 376 182V230H0Z" fill="#3FA08A" /><g stroke="#2F7F5B" strokeWidth="16">{[42, 106, 228, 292, 344].map((x) => <path key={x} d={`M${x} -5V210`} />)}</g><g stroke="#1D5B42" strokeWidth="4">{[42, 106, 228, 292, 344].map((x) => <path key={x} d={`M${x - 8} 40H${x + 8}M${x - 8} 96H${x + 8}M${x - 8} 152H${x + 8}`} />)}</g>
  <Hiker look={{ ...INES, hair: 'Ginger' }} x={262} y={186} s={0.86} /><Cut t="translate(262 137)"><path d="M-14 -8L-12 -26L-3 -14H3L12 -26L14 -8L0 12Z" fill="#fff" /></Cut><path d="M255 133L259 135M269 133L265 135M262 144V141" stroke="#D9405E" strokeWidth="3" strokeLinecap="round" /><Hiker look={look} x={76} y={194} s={0.92} /><Mate id="emma" x={142} y={196} s={0.88} />
</>;
const Fuji = ({ look }: Seen) => <>
  <Sky fill="#FFB88A" /><Sun x={76} y={92} r={40} fill="#FFF0C2" /><Cut><path d="M96 250L196 62Q222 52 248 62L370 250Z" fill="#46549C" /><path d="M196 62Q222 52 248 62L276 106 256 98 240 116 222 98 204 116 190 98 170 110Z" fill="#fff" /></Cut><Cloud x={14} y={150} s={1.4} /><Cloud x={292} y={136} s={1.2} /><Ground d="M-5 190C100 168 270 172 381 194V240H-5Z" fill="#26315E" />
  <Lamp x={188} y={160} s={1} /><Hiker look={INES} x={222} y={180} s={0.88} /><Hiker look={look} x={150} y={180} s={0.88} /><Mate id="daniel" x={100} y={188} s={0.82} /><Mate id="emma" x={274} y={188} s={0.82} /><Mate id="jack" x={50} y={196} s={0.78} />
</>;
const Hills = ({ look }: Seen) => <>
  <Sky fill="#BFE6F2" /><Sun x={310} y={46} r={24} /><Cloud x={60} y={52} s={0.9} /><Cut><path d="M-20 150C40 90 100 90 150 130C200 70 280 70 400 140V240H-20Z" fill="#A9D67E" /></Cut><Cut><path d="M-20 180C60 130 130 140 190 170C250 130 320 130 400 176V240H-20Z" fill="#5FA35B" /></Cut><Cut><rect x="218" y="62" width="22" height="24" fill="#fff" /><path d="M212 64L229 48L246 64Z" fill="#C9683F" /></Cut>
  <Ground d="M-5 194C100 180 260 184 381 196V240H-5Z" fill="#2C6A44" /><path d="M150 240C170 214 220 208 250 190" stroke="#C9683F" strokeWidth="16" fill="none" /><Hiker look={look} x={90} y={200} s={0.92} /><Mate id="jack" x={42} y={206} s={0.88} /><Hiker look={INES} x={140} y={204} s={0.88} /><Cut t="translate(300 206)"><path d="M-28 10C-28 -10 20 -10 24 4L30 10Z" fill="#D9932A" /><circle cx="30" cy="0" r="10" fill="#D9932A" /><path d="M34 -8L40 2L32 0Z" fill="#A8623C" /><path d="M-28 6C-40 2 -40 -8 -34 -12" stroke="#D9932A" strokeWidth="5" fill="none" strokeLinecap="round" /></Cut>
</>;
const Stove = ({ look }: Seen) => <>
  <Sky fill="#F6E3B8" /><Cut><rect x="40" y="24" width="70" height="66" fill="#8CC7E6" /></Cut><path d="M75 24V90M40 57H110" stroke="#A8623C" strokeWidth="6" /><Cut><path d="M220 20H352" stroke="#A8623C" strokeWidth="8" /></Cut><g fill="#D9932A">{[238, 268, 298, 330].map((x, i) => <g key={x}><path d={`M${x} 24V36`} stroke="#6B3C22" strokeWidth="3" /><circle cx={x} cy={46} r={10 + (i % 2) * 3} /></g>)}</g>
  <Cut><rect x="214" y="124" width="146" height="82" rx="6" fill="#C9683F" /><rect x="206" y="114" width="162" height="14" rx="5" fill="#8A3F2C" /><path d="M244 206V170C244 154 294 154 294 170V206Z" fill="#3A2030" /></Cut><Campfire x={269} y={196} s={0.8} /><Cut><rect x="232" y="88" width="44" height="28" rx="6" fill="#43303A" /><path d="M300 114V96C300 84 332 84 332 96V114Z" fill="#7F93C8" /></Cut><path d="M254 80C246 70 262 62 254 50M318 78C310 68 326 60 318 50" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
  <Ground d="M-5 200H381V240H-5Z" fill="#9A4F3C" /><Hiker look={DALVA} x={182} y={192} s={0.86} /><Hiker look={look} x={128} y={192} s={0.94} /><Mate id="tom" x={76} y={194} s={0.92} /><Hiker look={INES} x={28} y={196} s={0.88} /><Cat x={344} y={104} s={0.6} />
</>;
const Church = ({ look }: Seen) => <>
  <Sky fill="#8FD3EE" /><Cloud x={26} y={44} s={0.8} /><Cut><path d="M-20 180C60 120 140 130 200 150C260 110 330 120 400 160V240H-20Z" fill="#7FB86A" /></Cut><Cut><path d="M116 190V92C140 86 150 60 188 54C226 60 236 86 260 92V190Z" fill="#FFF8EC" /><rect x="92" y="78" width="38" height="112" fill="#FFF8EC" /><rect x="246" y="78" width="38" height="112" fill="#FFF8EC" /><path d="M88 80C92 52 130 52 134 80ZM242 80C246 52 284 52 288 80Z" fill="#C9683F" /></Cut>
  <path d="M116 100C146 92 150 68 188 62C226 68 230 92 260 100M92 90H130M246 90H284" stroke="#E0B45C" strokeWidth="6" fill="none" /><path d="M170 190V146C170 124 206 124 206 146V190Z" fill="#4F8A5B" /><circle cx="188" cy="98" r="11" fill="#8CC7E6" stroke="#E0B45C" strokeWidth="4" /><path d="M188 54V34M180 41H196" stroke="#E0B45C" strokeWidth="5" /><g fill="#5C93C4"><rect x="104" y="104" width="14" height="24" rx="7" /><rect x="258" y="104" width="14" height="24" rx="7" /></g>
  <Ground d="M-5 188C100 180 270 180 381 190V240H-5Z" fill="#C9B79A" /><Hiker look={look} x={138} y={198} s={0.84} /><Mate id="anna" x={240} y={198} s={0.84} /><Hiker look={INES} x={300} y={204} s={0.82} /><Mate id="daniel" x={70} y={204} s={0.82} />
</>;
const Waterfall = ({ look }: Seen) => <>
  <Sky fill="#A5DCC8" /><Cut><path d="M-10 -10H386V170H-10Z" fill="#4F8A5B" /></Cut><Cut><path d="M130 -10H250L262 170H118Z" fill="#6B4A3E" /></Cut><Cut><path d="M156 -10H226L236 178H146Z" fill="#E4F6FF" /></Cut><path d="M172 0V160M192 0V170M210 0V160" stroke="#8CC7E6" strokeWidth="5" strokeLinecap="round" /><g fill="#2C6A44"><circle cx="30" cy="40" r="44" /><circle cx="84" cy="96" r="38" /><circle cx="350" cy="50" r="46" /><circle cx="296" cy="104" r="36" /></g>
  <Ground d="M-10 168Q20 160 48 168T106 168 164 168 222 168 280 168 338 168 396 168V240H-10Z" fill="#B5763C" /><path d="M150 180H230M60 204H140M250 210H340" stroke="#F0C48A" strokeWidth="5" strokeLinecap="round" opacity=".7" /><Cut><path d="M-10 240V186C30 170 80 180 96 240ZM386 240V180C340 170 300 190 290 240Z" fill="#54393A" /></Cut><Hiker look={look} x={52} y={186} s={0.92} /><Mate id="emma" x={328} y={186} s={0.92} />
</>;
const Water = ({ dark }: { dark?: boolean }) => <Ground d="M0 128H376V200H0Z" fill={dark ? '#2F5A9A' : '#7CC4E4'} />;
const Waves = () => <Cut><path d="M226 134V112C226 92 254 92 254 112C254 82 296 82 296 112C296 94 322 94 322 112V134Z" fill="#fff" /><path d="M232 132V114C232 100 249 100 249 114V132ZM260 132V112C260 92 290 92 290 112V132ZM302 132V114C302 102 316 102 316 114V132Z" fill="#5C93C4" /><rect x="334" y="78" width="13" height="56" fill="#fff" /></Cut>;
const City = ({ fill }: { fill: string }) => <Cut><path d="M-10 134V90H20V70H46V96H70V56H94V100H122V78H150V104H180V88H206V134Z" fill={fill} /></Cut>;
const Capybara = ({ x, y, s }: { x: number; y: number; s: number }) => <Cut t={`translate(${x} ${y}) scale(${s})`}><path d="M-16 12V22M18 12V22" stroke="#6B3C22" strokeWidth="8" /><rect x="-30" y="-16" width="60" height="32" rx="16" fill="#A8764A" /><rect x="18" y="-28" width="34" height="24" rx="10" fill="#A8764A" /><circle cx="24" cy="-28" r="5" fill="#8A5230" /><circle cx="38" cy="-20" r="2.2" fill="#2C2154" /></Cut>;
const Lagoon = ({ look }: Seen) => <>
  <Sky fill="#CDEBF6" /><Sun x={60} y={40} r={20} /><Cut><path d="M-20 130C80 80 200 90 400 120V140H-20Z" fill="#8CC48A" /></Cut><City fill="#9CB4D8" /><Waves /><Water /><path d="M30 150H110M200 146H300M120 172H190" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /><Ground d="M-5 184C100 174 270 176 381 188V240H-5Z" fill="#7FB86A" /><path d="M-5 216C120 204 260 206 381 218" stroke="#F0C48A" strokeWidth="18" fill="none" />
  <Hiker look={look} x={142} y={198} s={0.92} /><Mate id="emma" x={194} y={198} s={0.92} /><Capybara x={270} y={202} s={0.8} /><Capybara x={334} y={210} s={0.7} /><Capybara x={52} y={206} s={0.7} />
</>;
const FLAGS = ['#E8574F', '#FFCF5C', '#3FB5A3', '#F49BB5', '#7C5BD0', '#F0803C', '#5B9BD5', '#8CC48A'];
const Party = ({ look }: Seen) => <>
  <Sky fill="#2A2166" /><Stars at={[[40, 80], [120, 96], [230, 88], [336, 92]]} /><Cut><path d="M-20 190C60 140 140 150 200 170C260 140 330 140 400 176V240H-20Z" fill="#24583F" /></Cut><path d="M-10 16Q188 86 386 16" stroke="#FAF8FF" strokeWidth="3" fill="none" />{FLAGS.map((c, i) => { const x = 22 + i * 47; const y = 27 + 24 * Math.sin((x / 376) * Math.PI); return <Cut key={c}><path d={`M${x - 12} ${y}H${x + 12}V${y + 28}L${x} ${y + 19}L${x - 12} ${y + 28}Z`} fill={c} /></Cut>; })}
  <Ground d="M0 184C120 174 250 176 376 186V230H0Z" fill="#8A4F3C" /><Campfire x={188} y={202} s={1.4} /><Hiker look={look} x={132} y={192} s={0.9} /><Mate id="ryan" x={244} y={192} s={0.9} /><Mate id="emma" x={292} y={196} s={0.88} /><Hiker look={DALVA} x={334} y={200} s={0.8} /><Mate id="tom" x={82} y={196} s={0.88} /><Hiker look={INES} x={36} y={200} s={0.86} />
</>;
const Finish = ({ look }: Seen) => <>
  <Sky fill="#2A2166" /><Stars at={[[24, 22], [90, 38], [150, 16], [252, 26], [350, 44]]} /><Cut><path d="M-20 130C60 70 120 40 160 40C200 44 280 110 400 126V140H-20Z" fill="#1F3A56" /></Cut><Lamp x={160} y={34} s={0.55} /><City fill="#3E3580" /><Waves /><Water dark /><Glow r={6} at={[[14, 128], [44, 130], [74, 128], [104, 130], [136, 128], [168, 130], [200, 128], [352, 130]]} /><Glow r={4} at={[[30, 152], [90, 158], [160, 150], [240, 158], [310, 150]]} />
  <Ground d="M-5 180C100 172 270 172 381 182V240H-5Z" fill="#47377F" /><Cut><path d="M96 214V116M280 214V116" stroke="#FAF8FF" strokeWidth="8" /><rect x="88" y="100" width="200" height="30" rx="6" fill="#D9405E" /></Cut><g fill="#fff">{[100, 120, 140, 160, 180, 200, 220, 240, 260].map((x, i) => <rect key={x} x={x} y={i % 2 ? 115 : 105} width="10" height="10" />)}</g>
  <Hiker look={look} x={188} y={200} s={0.96} /><Lamp x={222} y={164} s={0.65} /><Mate id="emma" x={140} y={202} s={0.86} /><Mate id="jack" x={248} y={204} s={0.86} /><Mate id="anna" x={56} y={204} s={0.84} /><Mate id="ryan" x={320} y={204} s={0.84} /><Cat x={356} y={212} s={0.6} />
</>;
type Near = 'refuge' | 'map' | 'fog' | 'wall' | 'cat' | 'camp' | 'tale' | 'radio' | 'storm' | 'door' | 'keeper' | 'ridge' | 'stars' | 'top';
export const FAR_SCENES: Record<Exclude<StoryArt, Near>, (p: Seen) => ReactNode> = {
  train: Train, cable: Cable, village: Village, lake: Lake, glacier: Glacier, tunnel: Tunnel, drowned: Drowned, lakelight: Lakelight,
  torii: Torii, deer: Deer, tearoom: Tearoom, lanterns: Lanterns, onsen: Onsen, inn: Inn, bamboo: Bamboo, fuji: Fuji,
  hills: Hills, stove: Stove, church: Church, waterfall: Waterfall, lagoon: Lagoon, party: Party, finish: Finish,
};
