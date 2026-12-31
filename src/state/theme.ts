import { useEffect, useSyncExternalStore } from 'react';
import { setSettings } from '@/domain/actions';
import { run, useHorizon } from './store';

export type Mode = 'light' | 'dark';
const query = window.matchMedia('(prefers-color-scheme: dark)');
const hostMode = (): Mode => {
  const set = document.documentElement.dataset.theme;
  return set === 'dark' || set === 'light' ? set : query.matches ? 'dark' : 'light';
};
const watch = (w: () => void) => {
  query.addEventListener('change', w);
  const seen = new MutationObserver(w);
  seen.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => { query.removeEventListener('change', w); seen.disconnect(); };
};
/** Follows the device until she picks a side with the sun and moon button. */
export const useMode = (): [Mode, () => void] => {
  const host = useSyncExternalStore(watch, hostMode);
  const chosen = useHorizon().state.settings.theme;
  const mode = chosen === 'auto' ? host : chosen;
  return [mode, () => run(setSettings({ theme: mode === 'dark' ? 'light' : 'dark' }))];
};
/** The phone's own bar on top takes the paper of the page, in the theme picked here and not in the phone's. */
export const usePhoneBar = (mode: Mode, section: string): void => {
  useEffect(() => {
    const app = document.querySelector('.app');
    const paper = app && getComputedStyle(app).getPropertyValue('--pale').trim();
    if (paper) for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')) meta.content = paper;
  }, [mode, section]);
};
