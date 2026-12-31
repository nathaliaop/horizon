import { say, t } from '../../i18n';
import type { Journey, RegionState, StopState } from './journey';
import type { Route } from './trail';

export interface Tip { id: string; title: string; detail: string; place: string; go: Route; progress: number }

const restful = new Set(['calm', 'sleep', 'mobility', 'stretch', 'hydrated', 'care', 'weigh']);
const singular: Record<string, string> = { days: 'day', sessions: 'session', nights: 'night' };
export const amount = (n: number, unit: string): string => `${n} ${say(n === 1 ? singular[unit] ?? unit : unit)}`;

/** Whether doing something today can still move this stop. */
const canMove = (x: StopState) => !x.stampedOn && !x.def.overnight && (x.today === 0 || x.def.unit === 'min' || x.def.unit === 'sessions');

/** The one next step: the open stop that is closest to its stamp and can move today. */
export const nextStep = (j: Journey): Tip | null => {
  const open = j.regions.filter((r) => r.openedOn !== null)
    .flatMap((r: RegionState) => r.stops.filter(canMove).map((x) => ({ x, share: x.done / x.target })))
    .filter(({ x }) => !j.climb.campDay || restful.has(x.def.id))
    .sort((a, b) => b.share - a.share);
  const best = open[0]?.x;
  if (!best) return null;
  const left = best.target - best.done;
  return {
    id: best.def.id,
    title: t('{x} to {place}', { x: amount(left, best.def.unit), place: say(best.def.place) }),
    detail: best.ask, place: best.def.place, go: best.def.go, progress: best.done / best.target,
  };
};
