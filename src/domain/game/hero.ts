import type { SkillId } from '../types';

/** What the player picks before the first event. The art gives each name its colour. */
export const SKINS = ['Fair', 'Light', 'Tan', 'Brown', 'Deep'] as const;
export const HAIRS = ['Black', 'Brown', 'Ginger', 'Blond', 'Pink', 'Grey'] as const;
export const STYLES = ['Long', 'Short', 'Bun', 'Curly'] as const;
export const JACKETS = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'] as const;
export const KEEPSAKES = ['Compass', 'Old photo', 'Harmonica', 'Lucky sock'] as const;
export interface Look {
  skin: (typeof SKINS)[number];
  /** Dark brown, and the last three styles, are only for people of the cast. */
  hair: (typeof HAIRS)[number] | 'Dark brown';
  style: (typeof STYLES)[number] | 'Bangs' | 'Wavy' | 'Swept';
  jacket: (typeof JACKETS)[number];
  beard?: true;
}
export type Keepsake = (typeof KEEPSAKES)[number];
export interface Hero { look: Look; keepsake: Keepsake; /** +1 on every roll of this skill. */ good: SkillId }
export const FIRST_HERO: Hero = { look: { skin: 'Light', hair: 'Brown', style: 'Long', jacket: 'Red' }, keepsake: 'Compass', good: 'perception' };
