import type { StoryState } from './game/story';
import type { BloodTest } from './blood';
import type { LangChoice } from '../i18n';
import type { DateKey } from './dates';

export type Id = string;
export type MealName = 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
export const MEALS: readonly MealName[] = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Added sugar only. Sugar inside whole fruit and plain milk is not counted. */
  sugar: number;
}

/** Fibre in grams, calcium and iron in milligrams. */
export interface Micros { fibre: number; calcium: number; iron: number }

export type FoodSource = 'TACO' | 'USDA' | 'OFF' | 'AI' | 'Saved' | 'Estimate';
export interface FoodEntry extends Macros {
  id: Id;
  name: string;
  grams: number;
  source: FoodSource;
  /** The added sugar is an estimate. */
  approx?: true;
  /** Per 100 g, kept only for foods the table does not know. */
  micros?: Micros;
}
/** The photo of a meal. The picture itself is kept with the other photos, under the same id. */
export interface Plate {
  id: Id;
  meal: MealName;
  /** What was written about it, for the AI to read together with the photo. */
  text?: string;
  /** `wait` until the AI has seen it, `none` when it found no food in it. */
  look?: 'wait' | 'none';
}

export type Quality = 'Fair' | 'Good' | 'Great';
export interface Sleep {
  bed: string;
  wake: string;
  quality: Quality;
  /** Came from the watch, so newer watch data may still correct it. */
  watch?: boolean;
}

export type Mood = 'Low' | 'Steady' | 'Good' | 'Great';
export type Stress = 'Calm' | 'Tense' | 'High';
export type Energy = 'Sleepy' | 'Steady' | 'Alert';
export interface CheckIn {
  mood?: Mood;
  stress?: Stress;
  energy?: Energy;
}
export type CheckInKey = keyof CheckIn;

export type BodyNote = 'Sore' | 'Headache' | 'Cramps' | 'Bloated' | 'Cravings' | 'Sick';
export const BODY_NOTES: readonly BodyNote[] = ['Sore', 'Headache', 'Cramps', 'Bloated', 'Cravings', 'Sick'];

export type CareId = 'morning' | 'evening' | 'meditation';

/** Serializable stopwatch: time already banked, plus the moment it was last started. */
export interface Stopwatch {
  bankedMs: number;
  startedAt: number | null;
}

export type SplitId = 'upper' | 'lower';
export interface SetLog {
  kg: number;
  reps: number;
  done: boolean;
}
export type CardioMachine = 'Treadmill' | 'Elliptical' | 'Bike' | 'Stairs';
export type CardioId = 'treadmill-intervals' | 'treadmill-incline' | 'treadmill-steady' | 'elliptical-intervals' | 'elliptical-steady' | 'bike-intervals' | 'bike-steady' | 'stairs-intervals' | 'stairs-steady';
/** A guided routine, or the bare machine names that older days were saved under. */
export type CardioKey = CardioId | 'Incline walk' | 'Bike' | 'Treadmill' | 'Stairs';
/** One stretch of time on a machine. `a` and `b` are its dials: speed and incline, or level and cadence. */
export interface Block { sec: number; a: number; b: number }
/** Warm-up, the main part (repeated with a slow part in intervals), cool-down. */
export interface CardioPlan { warm: Block; main: Block; slow: Block | null; rounds: number; cool: Block }
export interface LiftSession {
  sets: Record<Id, SetLog[]>;
  clock: Stopwatch;
  /** What the clock said when the last set was ticked, to put right a clock left running. */
  lastSetMs?: number;
  stretch: boolean;
  cardio: Partial<Record<CardioKey, Stopwatch>>;
}

/** Light is play that never got them warm: minutes, but no training zone. */
export type Zone = 'Z2' | 'VO2' | 'Light';
export type Play = 'Ring Fit' | 'Beat Saber' | 'Wii Sports' | 'Rope';
export type Activity = 'Walk / Jog' | 'Brisk walk' | 'Incline walk' | 'Elliptical' | 'Bike' | 'Stairs' | 'Run' | Play;
export type Surface = 'Treadmill' | 'Street';
export type Effort = 'Easy' | 'Moderate' | 'Hard';
export type Joints = 'Good' | 'A bit tight' | 'Sore';
export interface CardioLog {
  id: Id;
  title: string;
  zone: Zone;
  activity: Activity;
  surface?: Surface;
  /** The song, the sport or the level of a game. */
  played?: string;
  minutes: number;
  km?: number;
  effort: Effort;
  joints?: Joints;
  bpm?: number;
  /** Slot of the weekly plan this session fills, with the plan week it belonged to. */
  plan?: { slot: Id; week: number };
  /** The watch's own number for this workout, and whether they wrote it down as well. */
  watch?: Id;
  typed?: boolean;
}

export interface Targets {
  waterMl: number;
  sleepMin: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  caffeineCutoff: string;
  /** Steps a day, looked at as an average of the week. */
  steps: number;
}

/** Everything logged on one day. Targets are copied in, so changing a goal never rewrites the past. */
export interface DayLog {
  targets: Targets;
  waterMl: number;
  meds: Id[];
  care: CareId[];
  sleep?: Sleep;
  /** Clock time of each 80 mg can. */
  cans: string[];
  checkIn: CheckIn;
  notes: BodyNote[];
  meals: Partial<Record<MealName, FoodEntry[]>>;
  plates?: Plate[];
  lifts: Partial<Record<SplitId, LiftSession>>;
  /** Stability moves with every set done. */
  mobility: Id[];
  /** Which sets of each move are done. Missing on days logged before sets were tracked. */
  moves?: Record<Id, boolean[]>;
  cardio: CardioLog[];
  weightKg?: number;
  steps?: number;
  /** The steps the watch last brought. While `steps` still says the same, newer ones may replace it. */
  watchSteps?: number;
  /** The same, for the weight the scale brought. */
  watchKg?: number;
  assessments: Assessment[];
}

export type Method = 'Skinfold' | 'BIA';
export type ReadingName =
  | 'Tricep' | 'Subscapular' | 'Chest' | 'Midaxillary' | 'Suprailiac' | 'Abdominal' | 'Thigh'
  | 'Body water' | 'Visceral fat' | 'Bone mass' | 'Body protein' | 'Resting burn' | 'Metabolic age'
  | 'Waist' | 'Hip' | 'Arm';
export interface Assessment {
  method: Method;
  weightKg: number;
  fatPct: number;
  muscleKg?: number;
  /** Everything else the report prints, by the names in READINGS. */
  more?: Readings;
}
export type Readings = Partial<Record<ReadingName, number>>;

export type SkillId =
  | 'resilience' | 'vigor' | 'athletics' | 'acrobatics'
  | 'survival' | 'perception' | 'discipline' | 'persuasion';

export interface Med {
  id: Id;
  name: string;
  /** Weekdays it is taken on, Monday is 0. */
  days: readonly number[];
  time: string;
  /** Playful name, shown only inside Summit. */
  elixir: string;
  skill: SkillId;
  /** Off, it waits in Settings: not on any day's list, and silent. */
  remind: boolean;
}

export interface Profile {
  /** 0 until it is typed, like the goal. */
  heightCm: number;
  /** Gives the age on any day. `age` is only what was typed before the birthday was asked. */
  birth?: DateKey;
  age?: number;
  startKg: number;
  goalKg: number;
  /** Kilos to lose in a month, the pace they chose. */
  paceKg: number;
  /** Set while the weight is to be kept, not lost: since when, the calories from before, and the day they last went up. */
  keep?: { since: DateKey; kcal: number; stepOn?: DateKey };
}

export interface RunPlan {
  week: number;
  /** Monday on which this plan week began. */
  monday: DateKey;
  repeat: boolean;
}

export interface Settings {
  theme: 'light' | 'dark' | 'auto';
  language: LangChoice;
  reminders: boolean;
  hydrationNudge: boolean;
  waterByWeight: boolean;
  /** The step goal goes up by itself after two good weeks. */
  stepsRise: boolean;
  celebrations: boolean;
}

/** The whole save file. The game is never stored: it is computed from this. */
export type RunOn = Surface | 'Stairs' | 'Bike';
export interface LiveRun { on: DateKey; slot: Id; week: number; watch: Stopwatch; /** Seconds of the plan they moved past without doing them. */ skipped?: number; /** Kilometres of the plan inside those seconds. */ skippedKm?: number }
export interface GymNote { video?: string; setup?: Record<string, string> }
export interface HorizonState {
  version: 1;
  startedOn: DateKey;
  sample: boolean;
  profile: Profile;
  targets: Targets;
  meds: Med[];
  days: Record<DateKey, DayLog>;
  run: RunPlan;
  split: SplitId;
  /** The day `split` was chosen for. */
  splitOn: DateKey;
  /** 0 rests as long as the plan says for each exercise. */
  restSec: 0 | 60 | 90 | 180;
  autoRest: boolean;
  /** Cardio routines with numbers of their own. */
  cardioPlans: Partial<Record<CardioId, CardioPlan>>;
  /** Their own notes per exercise: a video, and where they set each part of the machine. */
  gym: Record<Id, GymNote>;
  /** The run being followed right now. */
  live: LiveRun | null;
  /** Where or on what each session of the week is done, when it is not the usual. */
  runOn?: Partial<Record<Id, Surface>>;
  /** The Monday from which weeks count towards the next step goal. */
  stepsSince: DateKey;
  /** Which round of defaults the save has already met. */
  edition: number;
  /** Watch workouts already dealt with, so one they removed stays removed. */
  seen: Id[];
  /** Taps on the watch already written down. */
  heard?: Id[];
  /** The day of the race, once they know it. Without it the app uses the expected one. */
  raceOn?: DateKey;
  /** Oldest first. */
  bloods: BloodTest[];
  /** The climbing story: who they are in it, and every choice made. */
  story: StoryState;
  settings: Settings;
  /** Last day whose overnight recap was shown. */
  recapSeen: DateKey;
  /** Days added to the clock by the sample tour. Always 0 in real use. */
  skippedDays: number;
}
