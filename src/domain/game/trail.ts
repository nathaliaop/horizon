import { t } from '../../i18n';
import type { DayFacts } from '../day';
import type { SkillId } from '../types';

export type Route = 'today' | 'history' | 'nutrition' | 'strength' | 'stability' | 'running' | 'body' | 'blood' | 'photos' | 'climb' | 'sheet' | 'about' | 'settings' | 'login';
export type RegionId = 'patagonia' | 'atacama' | 'peru' | 'alps' | 'norway' | 'iceland' | 'japan' | 'nepal' | 'zealand' | 'tanzania' | 'bahia' | 'minas';

export interface StopDef {
  id: string;
  place: string;
  target: number;
  unit: string;
  title: (n: number) => string;
  ask: (n: number) => string;
  /** What one day adds. */
  count: (f: DayFacts) => number;
  /** `week` keeps the best single week instead of the running total. */
  span: 'total' | 'week';
  /** Can only be judged once a day is over. */
  overnight?: true;
  skills: SkillId[];
  go: Route;
}
export interface RegionDef { id: RegionId; name: string; stops: readonly StopDef[] }

const yes = (b: boolean) => (b ? 1 : 0);

/** Every kind of goal. A map picks five and says how many. */
const GOALS = {
  hydrated: { unit: 'days', title: (n) => t('{n} Hydrated Days', { n }), ask: (n) => t('Reach your water goal on {n} days', { n }), count: (f) => yes(f.hydrated), span: 'total', skills: ['survival'], go: 'today' },
  care: { unit: 'days', title: (n) => t('{n} Care Days', { n }), ask: (n) => t('Morning skincare, and two meds if you take any, on {n} days', { n }), count: (f) => yes(f.careDay), span: 'total', skills: ['persuasion'], go: 'today' },
  lifts: { unit: 'sessions', title: (n) => t('{n} Strength Sessions', { n }), ask: (n) => t('Finish any {n} strength sessions', { n }), count: (f) => f.lifts, span: 'total', skills: ['resilience'], go: 'strength' },
  easy: { unit: 'min', title: (n) => t('{n} min of Zone 2', { n }), ask: (n) => t('{n} minutes in zone 2: walk, bike, stairs or jog', { n }), count: (f) => f.easyMin, span: 'total', skills: ['vigor'], go: 'running' },
  calm: { unit: 'days', title: (n) => t('{n} Meditation Days', { n }), ask: (n) => t('Meditate for 10 min on {n} days', { n }), count: (f) => yes(f.meditated), span: 'total', skills: ['perception'], go: 'today' },
  mobility: { unit: 'sessions', title: (n) => t('{n} Stability Days', { n }), ask: (n) => t('Do at least 2 Stability moves on {n} days', { n }), count: (f) => yes(f.mobility), span: 'total', skills: ['acrobatics'], go: 'stability' },
  protein: { unit: 'days', title: (n) => t('{n} Protein Days', { n }), ask: (n) => t('Reach your protein goal on {n} days', { n }), count: (f) => yes(f.protein), span: 'total', skills: ['survival'], go: 'nutrition' },
  caffeine: { unit: 'days', title: (n) => t('{n} Early Caffeine Days', { n }), ask: (n) => t('No caffeine after your cutoff on {n} days', { n }), count: (f) => yes(f.earlyCaffeine), span: 'total', overnight: true, skills: ['discipline'], go: 'today' },
  z2week: { unit: 'min', title: (n) => t('{n} min Zone 2 Week', { n }), ask: (n) => t('{n} zone 2 minutes inside one week', { n }), count: (f) => f.easyMin, span: 'week', skills: ['vigor'], go: 'running' },
  weigh: { unit: 'days', title: (n) => t('{n} Weigh-ins', { n }), ask: (n) => t('Log your weight on {n} days, whatever it says', { n }), count: (f) => yes(f.weighIn), span: 'total', skills: ['survival'], go: 'body' },
  hard: { unit: 'sessions', title: (n) => (n === 1 ? t('First Hard Session') : t('{n} Hard Sessions', { n })), ask: (n) => (n === 1 ? t('Log one hard incline walk, bike or interval session') : t('Log {n} hard incline walk, bike or interval sessions', { n })), count: (f) => f.hardSessions, span: 'total', skills: ['athletics'], go: 'running' },
  fourweek: { unit: 'sessions', title: () => t('A Full Strength Week'), ask: (n) => t('{n} strength sessions inside one week', { n }), count: (f) => f.lifts, span: 'week', skills: ['resilience'], go: 'strength' },
  sleep: { unit: 'nights', title: (n) => t('{n} Restful Nights', { n }), ask: (n) => t('Reach your sleep goal on {n} nights', { n }), count: (f) => yes(f.rested), span: 'total', skills: ['perception'], go: 'today' },
  sugar: { unit: 'days', title: (n) => t('{n} Low Sugar Days', { n }), ask: (n) => t('Stay under your sugar cap on {n} days', { n }), count: (f) => yes(f.lowSugar), span: 'total', overnight: true, skills: ['discipline'], go: 'nutrition' },
  allround: { unit: 'days', title: (n) => t('{n} All-Round Days', { n }), ask: (n) => t('Water, two meals and movement on the same day, {n} times', { n }), count: (f) => yes(f.allRound), span: 'total', skills: ['survival', 'resilience', 'vigor'], go: 'today' },
  steps: { unit: 'days', title: (n) => t('{n} Step Days', { n }), ask: (n) => t('Reach your steps goal on {n} days', { n }), count: (f) => yes(f.walked), span: 'total', skills: ['vigor'], go: 'today' },
  stretch: { unit: 'days', title: (n) => t('{n} Stretch Days', { n }), ask: (n) => t('Do at least 4 stretches on {n} days', { n }), count: (f) => yes(f.stretched), span: 'total', skills: ['acrobatics'], go: 'stability' },
} as const satisfies Record<string, Omit<StopDef, 'id' | 'place' | 'target'>>;
const map = (id: RegionId, name: string, ...stops: readonly (readonly [goal: keyof typeof GOALS, place: string, target: number])[]): RegionDef =>
  ({ id, name, stops: stops.map(([goal, place, target]) => ({ id: goal, place, target, ...GOALS[goal] })) });

/** One map a month, for a year. The goals grow slowly, and it ends at home, in the month of the race. */
export const REGIONS: readonly [RegionDef, ...RegionDef[]] = [
  map('patagonia', 'Patagonia', ['hydrated', 'Ushuaia', 10], ['care', 'El Chaltén', 12], ['lifts', 'Fitz Roy', 10], ['easy', 'Perito Moreno', 240], ['calm', 'Bariloche', 6]),
  map('atacama', 'Atacama', ['steps', 'San Pedro', 10], ['protein', 'Moon Valley', 12], ['mobility', 'El Tatio', 12], ['caffeine', 'Licancabur', 14], ['weigh', 'Miscanti', 3]),
  map('peru', 'Peru', ['sleep', 'Cusco', 12], ['hard', 'Salkantay', 3], ['sugar', 'Machu Picchu', 10], ['fourweek', 'Huayhuash', 4], ['allround', 'Titicaca', 12]),
  map('alps', 'Alps', ['stretch', 'Chamonix', 10], ['protein', 'Zermatt', 14], ['caffeine', 'Interlaken', 18], ['z2week', 'Dolomites', 120], ['weigh', 'Cortina', 4]),
  map('norway', 'Norway', ['hydrated', 'Bergen', 18], ['steps', 'Geiranger', 14], ['lifts', 'Trolltunga', 14], ['calm', 'Lofoten', 10], ['sleep', 'Tromsø', 14]),
  map('iceland', 'Iceland', ['care', 'Reykjavík', 20], ['hard', 'Geysir', 4], ['mobility', 'Skógafoss', 16], ['sugar', 'Vatnajökull', 14], ['easy', 'Kirkjufell', 400]),
  map('japan', 'Japan', ['hard', 'Kyoto', 4], ['steps', 'Nara', 16], ['sleep', 'Hakone', 16], ['calm', 'Kamakura', 12], ['allround', 'Mount Fuji', 16]),
  map('nepal', 'Nepal', ['hydrated', 'Kathmandu', 22], ['protein', 'Namche Bazaar', 18], ['lifts', 'Tengboche', 15], ['z2week', 'Ama Dablam', 150], ['weigh', 'Everest Base Camp', 4]),
  map('zealand', 'New Zealand', ['stretch', 'Queenstown', 14], ['caffeine', 'Milford Sound', 22], ['mobility', 'Tongariro', 20], ['sugar', 'Wanaka', 18], ['fourweek', 'Aoraki', 4]),
  map('tanzania', 'Tanzania', ['steps', 'Ngorongoro', 18], ['care', 'Serengeti', 24], ['easy', 'Kilimanjaro', 500], ['sleep', 'Zanzibar', 18], ['calm', 'Lake Natron', 14]),
  map('bahia', 'Bahia', ['hydrated', 'Lençóis', 24], ['hard', 'Vale do Pati', 4], ['protein', 'Pai Inácio', 20], ['stretch', 'Fumaça', 16], ['allround', 'Poço Azul', 18]),
  map('minas', 'Minas', ['z2week', 'Serra do Cipó', 160], ['mobility', 'Ibitipoca', 22], ['lifts', 'Pico da Bandeira', 15], ['sugar', 'Ouro Preto', 20], ['allround', 'Lagoa Santa', 20]),
];

/** The next map opens at three stamps of five, so one hard stop never blocks the road, and not before this one had its month. */
export const STAMPS_TO_OPEN = 3;
export const DAYS_PER_MAP = 30;
/** A second year asks a tenth more, but never every day of a month. */
export const targetOf = (def: StopDef, lap: number): number => {
  if (def.span === 'week' || !lap) return def.target;
  const more = Math.round(def.target * (1 + lap / 10));
  return def.unit === 'min' ? more : Math.min(def.unit === 'sessions' ? 18 : 26, more);
};
