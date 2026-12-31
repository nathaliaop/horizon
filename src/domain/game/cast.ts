import type { Look } from './hero';

export type MateId = 'jack' | 'tom' | 'emma' | 'anna' | 'ryan' | 'daniel';
export interface Mate { id: MateId; name: string; role: string; look: Look; /** The event that brings them in. */ from: string }
/** Everyone the player can grow close to. A new face is one row here. */
export const CAST: readonly Mate[] = [
  { id: 'jack', name: 'Jack', role: 'Climbing partner', look: { skin: 'Fair', hair: 'Dark brown', style: 'Wavy', jacket: 'Blue' }, from: 'first-night' },
  { id: 'tom', name: 'Tom', role: 'Hut keeper, awful jokes', look: { skin: 'Light', hair: 'Black', style: 'Short', jacket: 'Orange', beard: true }, from: 'first-night' },
  { id: 'emma', name: 'Emma', role: 'Always gets there first', look: { skin: 'Fair', hair: 'Black', style: 'Bangs', jacket: 'Purple' }, from: 'next-camp' },
  { id: 'anna', name: 'Anna', role: 'Knows the old stories', look: { skin: 'Tan', hair: 'Black', style: 'Long', jacket: 'Green' }, from: 'under-ice' },
  { id: 'ryan', name: 'Ryan', role: 'Radio and terrible coffee', look: { skin: 'Brown', hair: 'Black', style: 'Short', jacket: 'Yellow' }, from: 'code' },
  { id: 'daniel', name: 'Daniel', role: 'The one with the lamp', look: { skin: 'Light', hair: 'Black', style: 'Swept', jacket: 'Red' }, from: 'keeper' },
];
