import { useSyncExternalStore } from 'react';
import * as act from '@/domain/actions';
import type { Action } from '@/domain/actions';
import { changesBetween, readChanges } from '@/domain/changes';
import { addDays, toKey, type DateKey } from '@/domain/dates';
import { freshState } from '@/domain/defaults';
import { dayOf } from '@/domain/day';
import { journeyOf, rewardBetween, type Journey, type Reward } from '@/domain/game/journey';
import { rollPlan } from '@/domain/run';
import { raiseSteps } from '@/domain/steps';
import { sampleState } from '@/domain/sample';
import type { DayLog, HorizonState } from '@/domain/types';
import { langFor, setLang } from '@/i18n';
import { deviceHistory } from '@/ports/history';
import { photos } from '@/ports/photos';
import { DEMO, HISTORY, SAVE } from '@/ports/space';
import { localStore, type StateStore } from '@/ports/storage';

export { DEMO };

export interface Snapshot { state: HorizonState; today: DateKey; day: DayLog; journey: Journey; saved: boolean }
type Listener = (reward: Reward) => void;

const files: StateStore = localStore(SAVE);
const history = deviceHistory(HISTORY);
const realDate = (): DateKey => toKey(new Date());
const watchers = new Set<() => void>();
const rewarded = new Set<Listener>();

const snap = (state: HorizonState, saved: boolean): Snapshot => {
  const today = addDays(realDate(), state.skippedDays);
  // Words are chosen before the climb is retold, so its news comes out in the same language.
  const lang = langFor(state.settings.language, navigator.language);
  setLang(lang);
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  return { state, today, day: dayOf(state, today), journey: journeyOf(state, today), saved };
};
/** Turns the page to a new day: stops old clocks, lines up the next workout, moves the plan on. */
const openDay = (s: HorizonState): HorizonState => {
  const today = addDays(realDate(), s.skippedDays);
  const closed = raiseSteps(act.closeOldDays(s, { today, now: Date.now() }), today);
  const run = rollPlan(closed, today);
  return run === closed.run ? closed : { ...closed, run };
};
const first = (): HorizonState => (DEMO ? sampleState(realDate()) : freshState(realDate()));

const opened = openDay(files.load(realDate()) ?? first());
let current = snap(opened, files.save(opened));

const commit = (state: HorizonState) => {
  current = snap(state, files.save(state));
  for (const w of watchers) w();
};

/** Runs one change, saves it, and tells whoever cares what it was worth. */
export const run = (action: Action): void => {
  refresh();
  const before = current.journey;
  const was = current.state;
  const now = Date.now();
  commit(action(was, { today: current.today, now }));
  const changes = changesBetween(was, current.state, now);
  if (changes.length) void history.add(changes);
  const reward = rewardBetween(before, current.journey);
  if (reward.gain !== 0 || reward.moments.length) for (const r of rewarded) r(reward);
};
/** The same change, on a day gone by. */
export const runOn = (date: DateKey, action: Action): void => run((s, at) => action(s, { ...at, today: date }));
/** Changes that are not deeds: no reward, no toast. */
export const replaceState = (state: HorizonState): void => commit(openDay(state));
export const refresh = (): void => {
  if (addDays(realDate(), current.state.skippedDays) !== current.today) commit(openDay(current.state));
};
/** Everything there is: each day, and each change with its time. */
export const backupText = async (): Promise<string> => JSON.stringify({ ...current.state, history: await history.all() });
/** The history of a file takes the place of the one here. The files of the server have none, and leave the one here as it is. */
export const restoreBackup = async (state: HorizonState, file: unknown): Promise<void> => {
  replaceState(state);
  const { history: list } = file as { history?: unknown };
  if (list !== undefined) await history.replace(readChanges(list));
};
export const startFresh = (): void => { replaceState({ ...freshState(realDate()), settings: current.state.settings }); void history.replace([]); void photos.clear().catch(() => undefined); };
export const loadSample = (): void => replaceState({ ...sampleState(realDate()), settings: current.state.settings });
export const skipToTomorrow = (): void => replaceState({ ...current.state, skippedDays: current.state.skippedDays + 1 });
export const closeRecap = (): void => commit({ ...current.state, recapSeen: addDays(current.today, -1) });

export const onReward = (l: Listener): (() => void) => { rewarded.add(l); return () => { rewarded.delete(l); }; };
const watch = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
export const onChange = watch;
export const useHorizon = (): Snapshot => useSyncExternalStore(watch, () => current);
export const getSnapshot = (): Snapshot => current;
