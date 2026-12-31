import { useSyncExternalStore } from 'react';

/** A computer screen, where a section has room for all its parts at once. The same width as the last block of theme.css. */
const room = matchMedia('(min-width: 1080px)');
export const useWide = (): boolean => useSyncExternalStore((w) => { room.addEventListener('change', w); return () => room.removeEventListener('change', w); }, () => room.matches);
