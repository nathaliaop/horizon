import { addPlate, answerPlate, removePlate } from '@/domain/actions';
import type { DateKey } from '@/domain/dates';
import { newId } from '@/domain/ids';
import type { MealName } from '@/domain/types';
import { askAi } from '@/ports/meals';
import { photos } from '@/ports/photos';
import { shrink } from '@/ports/pictures';
import { syncPhotos } from './photos';
import { getSnapshot, runOn } from './store';

/** Big enough for the AI to read later, small enough for years of meals. */
const LONGEST = 1100;
const QUALITY = 0.75;

/** Keeps the photo of a meal. With `wait`, the AI has yet to see it. False when this browser could not keep it. */
export const keepPlate = async (on: DateKey, meal: MealName, photo: Blob, text = '', wait = false): Promise<boolean> => {
  try {
    const id = newId();
    await photos.save({ id, date: on, view: 'meal', blob: await shrink(photo, LONGEST, QUALITY) });
    runOn(on, addPlate({ id, meal, ...(text.trim() && { text: text.trim() }), ...(wait && { look: 'wait' as const }) }));
    void syncPhotos();
    return true;
  } catch { return false; }
};
export const dropPlate = (on: DateKey, id: string): void => { runOn(on, removePlate(id)); void photos.remove(id).then(syncPhotos).catch(() => undefined); };

let reading: Promise<void> | null = null;
const read = async (): Promise<void> => {
  for (const [on, day] of Object.entries(getSnapshot().state.days)) for (const plate of day.plates ?? []) {
    if (plate.look !== 'wait') continue;
    // Taken on another device, and not here yet.
    const shot = await photos.one(plate.id);
    if (!shot) continue;
    const items = await askAi(plate.text ?? '', shot.blob);
    if (items) runOn(on, answerPlate(plate.id, items));
  }
};
/** Shows the AI the photos that waited for internet. What fails waits for the next time. */
export const readPlates = (): Promise<void> => (reading ??= read().catch(() => undefined).finally(() => { reading = null; }));
