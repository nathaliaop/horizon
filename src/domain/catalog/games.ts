import type { Zone } from '../types';

/** What was played says how hard it was, so nobody has to rate it. Boxing and the top songs leave you breathless; bowling does not. */
export const BEATS = ['Easy', 'Normal', 'Hard', 'Expert', 'Expert+'] as const;
export type Beat = (typeof BEATS)[number];
export const beatZone = (b: Beat): Zone => (b === 'Expert' || b === 'Expert+' ? 'VO2' : b === 'Hard' ? 'Z2' : 'Light');

/** Wii Sports first, then what only Resort has. */
export const WII: readonly { name: string; zone: Zone }[] = [
  { name: 'Tennis', zone: 'Light' }, { name: 'Baseball', zone: 'Light' }, { name: 'Bowling', zone: 'Light' }, { name: 'Golf', zone: 'Light' }, { name: 'Boxing', zone: 'Z2' },
  { name: 'Swordplay', zone: 'Z2' }, { name: 'Table Tennis', zone: 'Light' }, { name: 'Basketball', zone: 'Light' }, { name: 'Cycling', zone: 'Z2' }, { name: 'Canoeing', zone: 'Light' },
  { name: 'Frisbee', zone: 'Light' }, { name: 'Archery', zone: 'Light' }, { name: 'Wakeboarding', zone: 'Light' }, { name: 'Power Cruising', zone: 'Light' }, { name: 'Air Sports', zone: 'Light' },
];
/** Ring Fit has its own difficulty, from 1 to 30. */
export const RING_MAX = 30;
export const ringZone = (n: number): Zone => (n >= 24 ? 'VO2' : n >= 12 ? 'Z2' : 'Light');
