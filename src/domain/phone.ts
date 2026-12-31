/**
 * The part of horizon that lives in the Android app and only changes through Google Play. Its number is PHONE in helper/app/build.gradle.
 * Add a line here only after that version is on Google Play: from then on an older one gets the dot on the gear.
 * An older one goes on working. The words need a line in pt-data.ts.
 */
export const PHONE_NEWS: readonly { n: number; brings: string }[] = [
  { n: 1, brings: 'Brings your weight from the scale' },
];
/** What the phone is still missing, newest first. Null when nobody knows of an app on it. */
export const phoneNews = (has: number | null): string[] => (has === null ? [] : PHONE_NEWS.filter((x) => x.n > has).map((x) => x.brings).reverse());
