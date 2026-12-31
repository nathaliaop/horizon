/**
 * What belongs to the owner and must not be in the public code: names for the people of the story, a care routine, a race
 * and why to do all this. It is in the variable `ADMIN_JSON` of the server, and only `save.ts` sends it, after the login.
 * Its shape is `Mine` in `src/domain/mine.ts`. Goals, meds and measures are not here: they are in the save.
 */
export const mine = (): unknown => {
  try { return JSON.parse(process.env.ADMIN_JSON ?? 'null'); }
  catch { return null; }
};
