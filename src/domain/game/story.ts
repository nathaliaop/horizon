import { addDays, daysBetween, type DateKey } from '../dates';
import type { HorizonState, Id, SkillId } from '../types';
import { CAST, type Mate, type MateId } from './cast';
import { CHAPTER_1 } from './chapter1';
import { CHAPTER_1_END } from './chapter1-end';
import { CHAPTER_2 } from './chapter2';
import { CHAPTER_3 } from './chapter3';
import { CHAPTER_4 } from './chapter4';
import type { Hero, Keepsake } from './hero';
import type { Journey } from './journey';
import { dieOf, stepUp, type Die, type SkillMap } from './skills';

export type StoryArt = 'refuge' | 'map' | 'fog' | 'wall' | 'cat' | 'camp' | 'tale' | 'radio' | 'storm' | 'door' | 'keeper' | 'ridge' | 'stars' | 'top'
  | 'train' | 'cable' | 'village' | 'lake' | 'glacier' | 'tunnel' | 'drowned' | 'lakelight'
  | 'torii' | 'deer' | 'tearoom' | 'lanterns' | 'onsen' | 'inn' | 'bamboo' | 'fuji'
  | 'hills' | 'stove' | 'church' | 'waterfall' | 'lagoon' | 'party' | 'finish';
export interface Ending { title: string; text: string; /** How a failed roll makes things worse. */ turn?: string; bonds: Partial<Record<MateId, number>> }
export interface Choice {
  id: Id;
  label: string;
  /** Without a skill there is no roll, and it always ends in `win`. */
  skill?: SkillId;
  need?: number;
  win: Ending;
  lose?: Ending;
  art?: StoryArt;
}
export interface StoryEvent {
  id: Id;
  title: string;
  art: StoryArt;
  teaser: string;
  /** First line, by how the event before ended: `choice-win` or `choice-lose`. */
  echo?: Record<string, string>;
  /** A line from the one they sat with on the last quiet night. */
  love?: Partial<Record<MateId, string>>;
  /** A line for whatever the player carries. */
  keep?: Record<Keepsake, string>;
  text: string[];
  choices: Choice[];
}
export const EVENTS: readonly StoryEvent[] = [...CHAPTER_1, ...CHAPTER_1_END, ...CHAPTER_2, ...CHAPTER_3, ...CHAPTER_4];
/** Four chapters of 13 weeks: one event a week for a year. */
export const CHAPTER_LENGTH = 13;
/** The night of each chapter when the player picks who to sit with. The last one decides who `love` lines come from. */
const NIGHTS: readonly Id[] = ['last-camp', 'lake-night', 'fuji-night', 'porch'];
export const closestTo = (s: StoryState): MateId | null => CAST.find((m) => m.id === s.picks.findLast((p) => NIGHTS.includes(p.event))?.choice)?.id ?? null;
export const DAYS_APART = 7;
export const ACTIVE_DAYS = 5;

/** Two dice, as in Ordem Paranormal II: today's shape and the skill. Older saves have a single die and a bonus. */
export interface Roll { die: Die; face: number; need: number; day?: { die: Die; face: number }; bonus?: number; /** What the white die said before a flame rolled it again. */ first?: number }
export interface StoryPick { event: Id; choice: Id; on: DateKey; roll?: Roll; /** A failed roll they took as it was. */ kept?: true }
/** What was chosen and rolled. Unlike the climb this is stored, because dice cannot be replayed. */
export interface StoryState {
  hero: Hero | null;
  picks: StoryPick[];
  /** Demo only: the next event does not wait for its week. */
  early?: boolean;
  /** How many events had opened when they last looked at Summit. */
  noticed?: number;
}
export const FRESH_STORY: StoryState = { hero: null, picks: [] };

export const eventOf = (id: Id): StoryEvent | undefined => EVENTS.find((e) => e.id === id);
export const totalOf = (r: Roll): number => r.face + (r.day?.face ?? 0) + (r.bonus ?? 0);
/** The same number twice, from 6 up. A die rolled again is never critical. */
export const critical = (r: Roll): boolean => r.first === undefined && r.face >= 6 && r.day?.face === r.face;
export const won = (p: StoryPick): boolean => !p.roll || totalOf(p.roll) >= p.roll.need;
export const choiceOf = (p: StoryPick): Choice | undefined => eventOf(p.event)?.choices.find((c) => c.id === p.choice);
export const endingOf = (p: StoryPick): Ending | undefined => { const c = choiceOf(p); return won(p) ? c?.win : c?.lose ?? c?.win; };

/** A failed or a critical roll makes the next skill die one size bigger, once. Choices without a roll keep it waiting. */
export const carried = (s: StoryState): boolean => { const last = s.picks.filter((p) => p.roll).at(-1); return !!last?.roll && (!won(last) || critical(last.roll)); };
/** The white die: a d4 with one heart or none, then one size for each heart more. */
export const dieFor = (hearts: number): Die => stepUp('d4', Math.max(0, hearts - 1));
/** What a choice rolls: the die of their hearts and the skill's own. */
export const diceFor = (s: StoryState, skill: SkillId, skills: SkillMap, hearts: number): { day: Die; skill: Die } => ({
  day: dieFor(hearts),
  skill: stepUp(dieOf(skills[skill]), (carried(s) ? 1 : 0) + (s.hero?.good === skill ? 1 : 0)),
});
const faceOf = (die: Die, chance: number): number => 1 + Math.floor(chance * Number(die.slice(1)));

/** The chances are numbers from 0 up to 1, thrown by the screen, so the rules stay the same every time. */
export const playEvent = (s: StoryState, event: Id, choice: Id, chances: readonly [number, number], skills: SkillMap, hearts: number, on: DateKey): StoryState => {
  const c = eventOf(event)?.choices.find((x) => x.id === choice);
  if (!c || s.picks.some((p) => p.event === event)) return s;
  const dice = c.skill && diceFor(s, c.skill, skills, hearts);
  const roll: Roll | undefined = dice ? { die: dice.skill, face: faceOf(dice.skill, chances[1]), need: c.need ?? 7, day: { die: dice.day, face: faceOf(dice.day, chances[0]) } } : undefined;
  return { hero: s.hero, picks: [...s.picks, { event, choice, on, ...(roll && { roll }) }] };
};

/** The failed roll a flame could still save: only the last one, once, on the day it was made. */
export const savable = (s: StoryState, flames: number, today: DateKey): StoryPick | null => {
  const last = s.picks.at(-1);
  return last?.roll?.day && !won(last) && !last.kept && last.roll.first === undefined && last.on === today && flames > 0 ? last : null;
};
const changeLast = (s: StoryState, change: (p: StoryPick) => StoryPick): StoryState => ({ ...s, picks: s.picks.map((p, i) => (i === s.picks.length - 1 ? change(p) : p)) });
/** Only the white die is rolled again. The new number stays, better or worse. */
export const rollAgain = (s: StoryState, chance: number): StoryState => changeLast(s, (p) => (p.roll?.day ? { ...p, roll: { ...p.roll, first: p.roll.day.face, day: { die: p.roll.day.die, face: faceOf(p.roll.day.die, chance) } } } : p));
export const takeRoll = (s: StoryState): StoryState => changeLast(s, (p) => ({ ...p, kept: true }));

export interface StoryView {
  /** The event waiting to be opened. */
  ready: StoryEvent | null;
  /** The one after the last, while its week goes by. */
  coming: StoryEvent | null;
  /** How many can be played right now, one after the other. */
  waiting: number;
  active: number;
  days: number;
}
/**
 * How many events their days have opened so far. The first is there from the start; each other one takes a week with
 * enough active days since the one before opened, played or not. So nothing is lost: they wait and pile up.
 */
const openedBy = (started: DateKey, journey: Pick<Journey, 'days'>, today: DateKey) => {
  const active = Object.entries(journey.days).filter(([d, x]) => x.facts.active && d <= today).map(([d]) => d).sort();
  let opened = 1;
  let from = started;
  for (;;) {
    const since = active.filter((d) => d > from);
    const week = addDays(from, DAYS_APART);
    const enough = since[ACTIVE_DAYS - 1];
    const on = enough && (enough > week ? enough : week);
    if (!on || on > today || opened >= EVENTS.length) return { opened, active: Math.min(ACTIVE_DAYS, since.length), days: Math.max(0, daysBetween(today, week)) };
    opened += 1;
    from = on;
  }
};
export const storyView = (s: Pick<HorizonState, 'story' | 'startedOn'>, journey: Pick<Journey, 'days'>, today: DateKey): StoryView => {
  const next = EVENTS.find((e) => !s.story.picks.some((p) => p.event === e.id)) ?? null;
  const { opened, active, days } = openedBy(s.startedOn, journey, today);
  const waiting = Math.max(s.story.early && next ? 1 : 0, opened - s.story.picks.length);
  return { ready: waiting > 0 ? next : null, coming: waiting > 0 ? null : next, waiting, active, days };
};
/** An event opened since they last looked at Summit. */
export const storyNews = (s: Pick<HorizonState, 'story'>, view: StoryView): boolean => view.waiting > 0 && s.story.picks.length + view.waiting > (s.story.noticed ?? 0);
/** The words of an event, with what it remembers. */
export const wordsOf = (e: StoryEvent, s: StoryState): string[] => {
  const last = s.picks.at(-1);
  const echo = last && e.echo?.[`${last.choice}-${won(last) ? 'win' : 'lose'}`];
  const keep = s.hero && e.keep?.[s.hero.keepsake];
  const near = closestTo(s);
  const love = near && e.love?.[near];
  return [...(echo ? [echo] : []), ...e.text, ...(love ? [love] : []), ...(keep ? [keep] : [])];
};

export const MAX_BOND = 5;
export interface Bond { mate: Mate; marks: number }
/** Everyone met so far. Meeting someone fills one mark, and every two steps closer fill another. */
export const bondsOf = (s: StoryState): Bond[] =>
  CAST.filter((mate) => s.picks.some((p) => p.event === mate.from))
    .map((mate) => ({ mate, marks: Math.min(MAX_BOND, 1 + Math.floor(s.picks.reduce((n, p) => n + (endingOf(p)?.bonds[mate.id] ?? 0), 0) / 2)) }));
