import type { DateKey } from '@/domain/dates';
import { readSave } from '@/domain/save';
import type { HorizonState } from '@/domain/types';

/** Where the save file lives. A cloud adapter only has to provide these two. */
export interface StateStore {
  load(today: DateKey): HorizonState | null;
  save(state: HorizonState): boolean;
}
export const localStore = (key: string): StateStore => ({
  load: (today) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? readSave(JSON.parse(raw), today) : null;
    } catch { return null; }
  },
  save: (state) => {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; } catch { return false; }
  },
});
