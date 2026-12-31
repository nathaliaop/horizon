import type { Id, SplitId } from '../types';

export interface Exercise {
  id: Id;
  name: string;
  sets: number;
  kg: number;
  reps: number;
  /** The top of the range, when the plan gives one. */
  upTo?: number;
}
export interface Split {
  id: SplitId;
  short: string;
  name: string;
  focus: string;
  /** Two in a group are done in turns: a set of one, a set of the other. */
  groups: readonly (readonly [Exercise, Exercise?])[];
  exercises: readonly Exercise[];
  /** Cardio that closes the workout. */
}
const ex = (id: Id, name: string, kg: number, reps: number | [number, number], sets = 3): Exercise =>
  ({ id, name, sets, kg, ...(typeof reps === 'number' ? { reps } : { reps: reps[0], upTo: reps[1] }) });
const split = (s: Omit<Split, 'exercises'>): Split => ({ ...s, exercises: s.groups.flatMap((g) => g.filter((e) => e !== undefined)) });
const R: [number, number] = [12, 15];

/** The trainer's plan: upper on Monday and Thursday, lower on Tuesday and Friday. */
export const SPLITS: readonly [Split, ...Split[]] = [
  split({ id: 'upper', short: 'Upper', name: 'Upper Body', focus: 'Arms · Back · Shoulders',
    groups: [
      [ex('u1a', 'French Press', 5, R), ex('u1b', 'Pec Deck', 20, R)],
      [ex('u2a', 'Close-Grip Pulldown', 30, R), ex('u2b', 'Standing DB Press', 5, R)],
      [ex('u3a', 'Cable Curl', 15, R), ex('u3b', 'Cable Upright Row', 20, R)],
      [ex('u4a', 'Bent-Over Plate Row', 5, R), ex('u4b', 'Lying Ab Machine', 5, 20)],
    ] }),
  split({ id: 'lower', short: 'Lower', name: 'Lower Body', focus: 'Quads · Hamstrings · Calves',
    groups: [
      [ex('l1a', 'Leg Extension', 55, 15), ex('l1b', 'Dumbbell Romanian Deadlift', 10, 15)],
      [ex('l2a', 'Seated Leg Curl', 45, 15), ex('l2b', 'Pulse Squat', 10, 15)],
      [ex('l3a', 'Hack Calf Raise', 15, 20), ex('l3b', 'Hack Squat', 15, 15)],
      [ex('l4', 'Incline Mountain Climber', 5, 15)],
    ] }),
];
/** Seconds between sets: 1:30 on Monday and Thursday, 3:00 on Tuesday and Friday. Any other day follows the workout. */
export const restOn = (day: number, id: SplitId): number => (day === 0 || day === 3 ? 90 : day === 1 || day === 4 ? 180 : id === 'upper' ? 90 : 180);
export const repsOf = (e: Exercise): string => (e.upTo ? `${e.reps}–${e.upTo}` : String(e.reps));
export const splitOf = (id: SplitId): Split => SPLITS.find((s) => s.id === id) ?? SPLITS[0];

export type PoseId = 'deadbug' | 'plank' | 'birddog' | 'balance' | 'hip' | 'openbook' | 'chest' | 'lat' | 'flexor' | 'ham' | 'glute' | 'calf';
export interface Mobility {
  id: PoseId;
  name: string;
  dose: string;
  cue: string;
  /** Seconds to hold on each side, for the moves that are held. */
  hold?: number;
}
export const MOBILITY: readonly Mobility[] = [
  { id: 'deadbug', name: 'Dead Bug', dose: '2 × 10 / side', cue: 'slow exhale' },
  { id: 'plank', name: 'Side Plank', dose: '2 × 35 s / side', cue: '', hold: 35 },
  { id: 'birddog', name: 'Bird-Dog', dose: '2 × 10 / side', cue: '2 s hold' },
  { id: 'balance', name: 'Single-Leg Balance', dose: '2 × 45 s / side', cue: '', hold: 45 },
  { id: 'hip', name: '90/90 Hip Switch', dose: '2 × 8 / side', cue: '' },
  { id: 'openbook', name: 'Thoracic Open Book', dose: '2 × 8 / side', cue: '' },
];
/** Held long and still, after the moves have warmed everything up: what lifting and running tighten most. */
export const STRETCHES: readonly Mobility[] = [
  { id: 'chest', name: 'Doorway Chest Stretch', dose: '2 × 30 s / side', cue: '', hold: 30 },
  { id: 'lat', name: 'Lat Stretch on a Post', dose: '2 × 30 s / side', cue: '', hold: 30 },
  { id: 'flexor', name: 'Kneeling Hip Flexor', dose: '2 × 30 s / side', cue: '', hold: 30 },
  { id: 'ham', name: 'Hamstring, Heel Up', dose: '2 × 30 s / side', cue: '', hold: 30 },
  { id: 'glute', name: 'Figure-Four Glutes', dose: '2 × 30 s / side', cue: '', hold: 30 },
  { id: 'calf', name: 'Calf at the Wall', dose: '2 × 30 s / side', cue: '', hold: 30 },
];
/** Monday, Tuesday, Thursday and Friday. */
export const LIFT_DAYS: readonly number[] = [0, 1, 3, 4];
/** Mon and Thu upper, Tue and Fri lower. A day without weights shows the one coming next. */
export const splitFor = (day: number): SplitId => (day === 1 || day === 4 ? 'lower' : 'upper');
/** One for the trunk, one for the hips or the balance, and round again: each move comes back every three days. */
const MORNINGS: readonly Id[] = ['deadbug', 'hip', 'plank', 'openbook', 'birddog', 'balance'];
/** The Outlive moves of a morning, whatever the training of that day. */
export const movesFor = (weekday: number, count = 2): readonly Mobility[] =>
  Array.from({ length: count }, (_, i) => MOBILITY.find((m) => m.id === MORNINGS[((weekday % 3) * 2 + i) % MORNINGS.length])!);
/** Every move is done twice, and each time is ticked on its own. */
export const MOVE_SETS = 2;
