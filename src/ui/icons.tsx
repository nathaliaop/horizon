import type { SkillId } from '@/domain/types';

const PATHS = {
  tent: 'M3 20L12 5l9 15zM12 5l-1.5-2.5M12 5l1.5-2.5M9 20l3-6 3 6',
  eye: 'M2.5 12C6 6 18 6 21.5 12 18 18 6 18 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  hourglass: 'M6 3h12M6 21h12M7.5 3c0 5 4.5 5.5 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 5.5-4.5 9s4.5 4 4.5 9',
  talk: 'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 10h.1M12 10h.1M16 10h.1',
  image: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3.5 17l5-5 4 4 3-3 5 5M15.5 8.5h.1',
  sun: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4 10l2 1.5M20 10l-2 1.5M7 21.5h10',
  bowl: 'M2.5 11.5h19a9.5 9.5 0 0 1-5.5 8.5h-8a9.5 9.5 0 0 1-5.5-8.5zM11 11.5C6.5 11.5 4.5 8.5 5 4.5 9.5 4.5 11.5 7.5 11 11.5zM13.5 11.5a3.2 3.2 0 1 1 5.8 0',
  bell: 'M7 12h10M4.5 8.5v7M7 6v12M17 6v12M19.5 8.5v7M2.5 11v2M21.5 11v2',
  scale: 'M5 4h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4zM8 11a4.5 4.5 0 0 1 8 0zM12 11l1.5-2.5',
  peak: 'M2.5 19.5l7-13 4 7 2-3 6 9zM7.5 10.5l2 1.5 2-1.5',
  foot: 'M12.5 3c2.6 0 3.6 2.8 3.2 6-.3 2-1.1 3-1.2 5H9.3C9.2 11.5 8 10 8 7.3 8 4.8 10 3 12.5 3zM9.6 17.5h4.7v1.2a2.35 2.35 0 0 1-4.7 0z',
  drop: 'M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2-6 6-11z',
  pill: 'M8 4.5a4 4 0 0 1 5.7 0l5.8 5.8a4 4 0 0 1-5.7 5.7L8 10.2a4 4 0 0 1 0-5.7zM10.9 13.1l5.7-5.7',
  drumstick: 'M8.6 15.4C6.5 13 7 8.5 10 5.5S17.8 2 20 4s1.5 7.2-1.5 10.2-7.5 3.4-9.9 1.2zM7.9 13.4l-2.5 2.5a2.2 2.2 0 1 0-1.9 3.6 2.2 2.2 0 1 0 4.6.9 2.2 2.2 0 0 0 0-1.9l2.5-2.5',
  flag: 'M6 21V4l12 4.5-12 4.5',
  moon: 'M19 14.5A8 8 0 0 1 9.5 5 8 8 0 1 0 19 14.5z',
  can: 'M8 3h8l1.5 3v13L16 21H8l-1.5-2V6zM6.5 6h11M13 9l-3 4h4l-3 4',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21',
  code: 'M4 5v14M7.5 5v14M10 5v14M14 5v14M16.5 5v14M20 5v14',
  mark: 'M6 3.5h12v17l-6-4.5-6 4.5z',
  cam: 'M4 7.5h3.5L9 5h6l1.5 2.5H20v12H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  pen: 'M4 20l1-4.5L16 4.5a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19zM14 6.5l3.5 3.5',
  gear: 'M10.3 5.0L10.6 2.5L13.4 2.5L13.7 5.0L15.7 5.8L17.7 4.3L19.7 6.3L18.2 8.3L19.0 10.3L21.5 10.6L21.5 13.4L19.0 13.7L18.2 15.7L19.7 17.7L17.7 19.7L15.7 18.2L13.7 19.0L13.4 21.5L10.6 21.5L10.3 19.0L8.3 18.2L6.3 19.7L4.3 17.7L5.8 15.7L5.0 13.7L2.5 13.4L2.5 10.6L5.0 10.3L5.8 8.3L4.3 6.3L6.3 4.3L8.3 5.8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  heart: 'M3 12h4l2-4 3 8 2-4h7M12 20C5 15.5 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3.5-2 7-9 11.5z',
  bolt: 'M13 2.5L5 14h6l-1 7.5L19 10h-6z',
  bal: 'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM4 10h16M12 9v6M12 15l-4 6M12 15h5l1-3',
  lotus: 'M12 5c3 3 3 8 0 12-3-4-3-9 0-12zM12 17c-5 1-8-2-9-6 4-.5 7 1 9 6zM12 17c5 1 8-2 9-6-4-.5-7 1-9 6zM5 20h14',
  shield: 'M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z',
  spark: 'M10 4c3.5 4.5 5 6.5 5 9.5a5 5 0 0 1-10 0C5 10.5 6.5 8.5 10 4zM19 3v5M16.5 5.5h5',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  day: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19',
  past: 'M3.5 4.5v5h5M4 9.5a8.5 8.5 0 1 1-.4 4M12.2 8v4.6l3.2 2',
  wait: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5v5l3.2 2',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5h.1',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8.5 5v14M15.5 5v14',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
} as const;

export type IconName = keyof typeof PATHS;
/** A skill's icon shows the skill itself. The habit that raises it is always written next to it. */
export const SKILL_ICON: Record<SkillId, IconName> = { resilience: 'shield', vigor: 'heart', athletics: 'bolt', acrobatics: 'bal', survival: 'tent', perception: 'eye', discipline: 'hourglass', persuasion: 'talk' };
export const iconPath = (name: IconName): string => PATHS[name];

export function Icon({ name, size = 22, weight = 2.2 }: { name: IconName; size?: number; weight?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <path d={PATHS[name]} />
    </svg>
  );
}
