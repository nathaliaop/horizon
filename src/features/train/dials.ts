import { loose, t } from '@/i18n';
import { speedsOn } from '@/domain/pace';
import type { HorizonState, RunOn } from '@/domain/types';

/** What to set on the machine, in the numbers it shows. */
export const dialText = (s: Pick<HorizonState, 'cardioPlans'>, on: RunOn, part: 'fast' | 'easy'): string => {
  const d = speedsOn(s, on)[part];
  return on === 'Bike' ? `${t('level {n}', { n: d.a })}, ${d.b} rpm` : `${loose(d.a)} km/h`;
};
