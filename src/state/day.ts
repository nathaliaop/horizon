import { createContext, useContext } from 'react';
import type { Action } from '@/domain/actions';
import type { DateKey } from '@/domain/dates';
import { dayOf } from '@/domain/day';
import { runOn, useHorizon } from './store';

/** Which day the windows inside read and write. Without one, today. */
export const OnDay = createContext<DateKey | null>(null);
export const useDay = () => {
  const now = useHorizon();
  const on = useContext(OnDay) ?? now.today;
  return { state: now.state, on, past: on !== now.today, day: on === now.today ? now.day : dayOf(now.state, on), run: (action: Action) => runOn(on, action) };
};
