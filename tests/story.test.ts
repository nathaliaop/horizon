import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { addDays } from '@/domain/dates';
import { emptyDay } from '@/domain/day';
import { freshState } from '@/domain/defaults';
import { CAST } from '@/domain/game/cast';
import { FIRST_HERO, KEEPSAKES } from '@/domain/game/hero';
import { flameLog, flamesAt, heartsOn } from '@/domain/game/readiness';
import { journeyOf } from '@/domain/game/journey';
import { bondsOf, carried, critical, diceFor, dieFor, CHAPTER_LENGTH, endingOf, eventOf, EVENTS, storyView, totalOf, won, wordsOf } from '@/domain/game/story';
import { freshSkills } from '@/domain/game/skills';
import { expectedRace, raceView } from '@/domain/race';
import { raceStage, weekOf } from '@/domain/run';
import { readSave } from '@/domain/save';
import type { HorizonState } from '@/domain/types';
import { ptData } from '@/i18n/pt-data';

const D0 = '2026-12-14';
const run = (s: HorizonState, today: string, ...actions: act.Action[]) => actions.reduce((x, a) => a(x, { today, now: 0 }), s);
const view = (s: HorizonState, today: string) => storyView(s, journeyOf(s, today), today);
const start = () => run(freshState(D0), D0, act.setHero({ ...FIRST_HERO, good: 'vigor' }));
const LOW = [0, 0] as const;
const HIGH = [0.99, 0.99] as const;

describe('the story', () => {
  test('the first event is there from day one, the next after a week with five active days', () => {
    let s = start();
    expect(view(s, D0).ready?.id).toBe('first-night');
    s = run(s, D0, act.chooseInStory('first-night', 'knots', LOW));
    for (let i = 1; i <= 5; i++) s = run(s, addDays(D0, i), act.addWater(250));
    expect(view(s, addDays(D0, 5))).toMatchObject({ ready: null, active: 5, days: 2 });
    expect(view(s, addDays(D0, 7)).ready?.id).toBe('map');
  });
  test('a roll that works builds its skill and lifts her, a failed one takes nothing away', () => {
    const s = start();
    const id = EVENTS[0]!.choices.find((c) => c.skill)!.id;
    const skill = EVENTS[0]!.choices.find((c) => c.skill)!.skill!;
    const play = (chances: readonly [number, number]) => run(s, D0, act.chooseInStory('first-night', id, chances));
    const tomorrow = addDays(D0, 1);
    const before = journeyOf(s, tomorrow);
    expect(journeyOf(play(LOW), tomorrow).altitude).toBe(before.altitude);
    const won6 = { ...play(HIGH), story: { ...play(HIGH).story, picks: play(HIGH).story.picks.map((p) => ({ ...p, roll: { die: 'd6' as const, face: 6, need: 7, day: { die: 'd6' as const, face: 5 } } })) } };
    const half = journeyOf(won6, tomorrow);
    expect([half.altitude - before.altitude, half.skills[skill].steps, half.skills[skill].points]).toEqual([24, 0, 80]);
    const twin = { ...won6, story: { ...won6.story, picks: won6.story.picks.map((p) => ({ ...p, roll: { ...p.roll!, day: { die: 'd6' as const, face: 6 } } })) } };
    expect(journeyOf(twin, tomorrow).skills[skill].steps).toBe(1);
  });
  test('a flame rolls only the white die again, once, on the same day', () => {
    // A day with nothing, then one back on their feet.
    const fell = { ...start(), startedOn: addDays(D0, -3) };
    const up = run(fell, addDays(D0, -2), act.addWater(3000), act.toggleCare('morning'), act.toggleCare('evening'), act.setMove('plank', [true, true]), act.setMove('hip', [true, true]));
    const s = run(up, D0, act.chooseInStory('first-night', 'truth', LOW));
    expect([won(s.story.picks[0]!), heartsOn(s, D0).hearts, flamesAt(flameLog(s, D0), D0)]).toEqual([false, 0, 1]);
    const again = run(s, D0, act.answerRoll(0.99));
    const [pick] = again.story.picks;
    expect([pick!.roll!.first, pick!.roll!.face, pick!.roll!.day!.face]).toEqual([1, s.story.picks[0]!.roll!.face, Number(s.story.picks[0]!.roll!.day!.die.slice(1))]);
    expect(flamesAt(flameLog(again, D0), D0)).toBe(0);
    expect(run(again, D0, act.answerRoll(0)).story).toBe(again.story);
    const kept = run(s, D0, act.answerRoll(null));
    expect(run(kept, D0, act.answerRoll(0.99)).story).toBe(kept.story);
    expect(run(s, addDays(D0, 1), act.answerRoll(0.99)).story).toBe(s.story);
    expect(critical({ die: 'd8', face: 6, need: 7, day: { die: 'd8', face: 6 }, first: 2 })).toBe(false);
  });
  test('neither a failed roll nor a spent flame takes back a metre', () => {
    let s = start();
    for (let i = 0; i < 9; i++) s = run(s, addDays(D0, i), act.addWater(3000), act.logSteps(9000, addDays(D0, i)));
    const today = addDays(D0, 8);
    const before = journeyOf(s, today).altitude;
    const lost = run(s, today, act.chooseInStory('first-night', 'truth', LOW));
    expect([journeyOf(lost, today).altitude, journeyOf(run(lost, today, act.answerRoll(0)), today).altitude]).toEqual([before, before]);
  });
  test('events she does not play wait for her, and pile up', () => {
    let s = start();
    for (let i = 1; i <= 21; i++) s = run(s, addDays(D0, i), act.addWater(250));
    const today = addDays(D0, 21);
    expect(view(s, today)).toMatchObject({ waiting: 4, ready: { id: 'first-night' } });
    s = run(s, today, act.chooseInStory('first-night', 'knots', LOW), act.chooseInStory('map', 'ask', LOW), act.chooseInStory('first-rope', 'follow', LOW));
    expect(view(s, today).waiting).toBe(1);
    s = run(s, today, act.chooseInStory(EVENTS[3]!.id, EVENTS[3]!.choices[0]!.id, LOW));
    expect(view(s, today)).toMatchObject({ waiting: 0, ready: null, days: 7 });
  });
  test('a quiet week only delays it, and the demo can hurry it once', () => {
    const s = run(start(), D0, act.chooseInStory('first-night', 'knots', LOW));
    const v = view(s, addDays(D0, 30));
    expect([v.ready, v.coming?.id, v.active]).toEqual([null, 'map', 0]);
    const early = run(s, D0, act.hurryStory());
    expect(view(early, D0).ready?.id).toBe('map');
    expect(view(run(early, D0, act.chooseInStory('map', 'ask', LOW)), D0).ready).toBeNull();
  });
  test('a failed roll makes the next die bigger, once, and choices without dice keep it', () => {
    let s = run(start(), D0, act.chooseInStory('first-night', 'truth', LOW));
    expect(s.story.picks[0]).toMatchObject({ roll: { die: 'd4', face: 1, need: 7, day: { die: 'd4', face: 1 } } });
    expect(won(s.story.picks[0]!)).toBe(false);
    expect(endingOf(s.story.picks[0]!)?.turn).toBeTruthy();
    const dice = (skill: 'perception' | 'vigor', hearts = 1) => Object.values(diceFor(s.story, skill, freshSkills(), hearts));
    expect([carried(start().story), carried(s.story), dice('perception'), dice('vigor', 3), dice('vigor', 5)]).toEqual([false, true, ['d4', 'd6'], ['d8', 'd8'], ['d12', 'd8']]);
    expect(carried(run(s, D0, act.chooseInStory('map', 'ask', LOW)).story)).toBe(true);
    const again = run(s, D0, act.chooseInStory('map', 'study', LOW));
    expect(carried(again.story)).toBe(true);
    s = run(s, D0, act.chooseInStory('map', 'study', [0.6, 0.99]));
    expect(s.story.picks[1]?.roll).toMatchObject({ die: 'd6', face: 6 });
    expect(carried(s.story)).toBe(false);
  });
  test('today is a die from d4 to d12, equal high dice are critical, and older saves still count', () => {
    expect([0, 1, 2, 3, 4, 5].map(dieFor)).toEqual(['d4', 'd4', 'd6', 'd8', 'd10', 'd12']);
    const roll = (a: number, b: number) => ({ die: 'd8' as const, face: a, need: 7, day: { die: 'd8' as const, face: b } });
    expect([roll(6, 6), roll(5, 5), roll(7, 6)].map(critical)).toEqual([true, false, false]);
    expect(carried({ ...start().story, picks: [{ event: 'map', choice: 'study', on: D0, roll: roll(6, 6) }] })).toBe(true);
    const old = { die: 'd4' as const, face: 2, bonus: 1, need: 3 };
    expect([totalOf(old), won({ event: 'map', choice: 'study', on: D0, roll: old })]).toEqual([3, true]);
  });
  test('an event is played once, and only with choices it has', () => {
    const s = run(start(), D0, act.chooseInStory('first-night', 'truth', LOW));
    expect(run(s, D0, act.chooseInStory('first-night', 'truth', HIGH)).story).toBe(s.story);
    expect(run(s, D0, act.chooseInStory('map', 'fly', HIGH)).story).toBe(s.story);
  });
  test('people appear once met, and grow closer up to five', () => {
    expect(bondsOf(start().story)).toEqual([]);
    const s = run(start(), D0, act.chooseInStory('first-night', 'knots', LOW), act.chooseInStory('map', 'ask', LOW), act.chooseInStory('first-rope', 'follow', LOW));
    expect(bondsOf(s.story).map((b) => [b.mate.name, b.marks])).toEqual([['Jack', 4], ['Tom', 1]]);
    const whole = EVENTS.reduce((x, e) => run(x, D0, act.chooseInStory(e.id, e.choices[0]!.id, HIGH)), start());
    expect(bondsOf(whole.story).map((b) => b.mate.name)).toEqual(CAST.map((m) => m.name));
    expect(Math.max(...bondsOf(whole.story).map((b) => b.marks))).toBe(5);
    expect(view(whole, D0)).toMatchObject({ ready: null, coming: null });
    expect(EVENTS).toHaveLength(CHAPTER_LENGTH * 4);
  });
  test('every event remembers every way the one before could end', () => {
    EVENTS.slice(1).forEach((e, i) => {
      const ways = EVENTS[i]!.choices.flatMap((c) => (c.lose ? [`${c.id}-win`, `${c.id}-lose`] : [`${c.id}-win`]));
      expect(Object.keys(e.echo ?? {}).sort()).toEqual(ways.sort());
    });
    const s = run(start(), D0, act.chooseInStory('first-night', 'bread', LOW));
    expect(wordsOf(EVENTS[1]!, s.story)).toEqual([EVENTS[1]!.echo!['bread-lose'], ...EVENTS[1]!.text, EVENTS[1]!.keep!.Compass]);
  });
  test('whoever she sat with on the last quiet night is remembered', () => {
    const upTo = (night: string) => EVENTS.slice(0, EVENTS.findIndex((e) => e.id === 'crevasse')).reduce((x, e) => run(x, D0, act.chooseInStory(e.id, e.id === 'last-camp' ? night : e.choices[0]!.id, HIGH)), start());
    const crevasse = eventOf('crevasse')!;
    expect(wordsOf(crevasse, upTo('emma').story)).toContain(crevasse.love!.emma);
    expect(wordsOf(crevasse, upTo('all').story)).not.toContain(crevasse.love!.emma);
  });
  test('every roll can fail, a failure has a price, and every line is translated', () => {
    const lines = EVENTS.flatMap((e) => [e.title, e.teaser, ...e.text, ...Object.values(e.echo ?? {}), ...Object.values(e.keep ?? {}), ...Object.values(e.love ?? {}),
      ...e.choices.flatMap((c) => [c.label, ...[c.win, c.lose].flatMap((x) => (x ? [x.title, x.text, ...(x.turn ? [x.turn] : [])] : []))])]);
    expect([...lines, ...KEEPSAKES, ...CAST.map((m) => m.role)].filter((x) => !(x in ptData))).toEqual([]);
    for (const c of EVENTS.flatMap((e) => e.choices)) { expect(!!c.skill, c.id).toBe(!!c.lose?.turn); expect(c.need ?? 0).toBeLessThanOrEqual(10); }
  });
  test('the look can change, the pocket and the talent stay', () => {
    const s = start();
    const was = s.story.hero!;
    const now = run(s, D0, act.setHero({ look: { ...was.look, hair: 'Pink' }, keepsake: 'Harmonica', good: 'survival' })).story.hero!;
    expect(now).toEqual({ ...was, look: { ...was.look, hair: 'Pink' } });
  });
  test('older saves start the story, newer ones keep it', () => {
    const { story: _, ...old } = freshState(D0);
    expect(readSave(old, D0)?.story).toEqual({ hero: null, picks: [] });
    const s = run(start(), D0, act.chooseInStory('first-night', 'knots', LOW));
    expect(readSave(JSON.parse(JSON.stringify(s)), D0)?.story).toEqual(s.story);
  });
});
describe('the race', () => {
  test('the last weeks get easier, whatever week the plan is in', () => {
    const at = (week: number, days = {}) => ({ ...freshState(D0), run: { week, monday: '2026-01-05', repeat: false }, days, raceOn: '2027-12-05' });
    const see = (week: number, today: string, days = {}) => { const w = weekOf(at(week, days), today); return [raceStage(at(week, days), today), w.long?.km, w.minutes, w.hard.rounds]; };
    expect(see(36, '2027-11-10')).toEqual([null, 18, 40, 4]);
    expect(see(36, '2027-11-17')).toEqual(['easier', 11.5, 40, 4]);
    expect(see(36, '2027-11-24')).toEqual(['easier', 7.5, 30, 3]);
    expect(see(36, '2027-12-01')).toEqual(['race', 18, 25, 2]);
    expect(see(13, '2027-11-17')).toEqual(['easier', 6, 40, 4]);
    expect(see(5, '2027-12-01')).toEqual([null, undefined, 31, 4]);
    // The 18 km are done: Sundays rise and fall until three weeks before.
    const long = { ...emptyDay(freshState(D0).targets), cardio: [{ id: 'x', title: '', zone: 'Z2' as const, activity: 'Walk / Jog' as const, minutes: 150, effort: 'Easy' as const, plan: { slot: 'day3', week: 36 } }] };
    expect(['2027-10-20', '2027-10-27', '2027-11-03', '2027-11-10'].map((d) => see(36, d, { '2027-10-03': long }).slice(0, 2))).toEqual([['hold', 14], ['hold', 15.5], ['hold', 10], ['hold', 18]]);
  });
  test('is expected on the first Sunday of December', () => {
    expect([expectedRace('2026-01-05'), expectedRace('2026-12-06'), expectedRace('2026-12-07'), expectedRace('2024-05-01')]).toEqual(['2026-12-06', '2026-12-06', '2027-12-05', '2024-12-01']);
  });
  test('knows the weeks to spare and the real date once it is out', () => {
    const s = freshState('2026-12-28');
    expect(raceView(s, '2026-12-28')).toMatchObject({ date: '2027-12-05', expected: true, weeks: 48, spare: 13, signUps: false });
    expect(raceView(s, '2027-08-10').signUps).toBe(true);
    const real = run(s, '2026-12-28', act.setRace('2027-08-01'));
    expect(raceView(real, '2026-12-28')).toMatchObject({ expected: false, spare: -5 });
    expect(raceView(real, '2027-08-02').date).toBe('2027-12-05');
    expect(run(real, '2026-12-28', act.setRace(null)).raceOn).toBeUndefined();
  });
});
