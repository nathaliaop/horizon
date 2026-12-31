import { t } from '@/i18n';
import { useSyncExternalStore } from 'react';
import { Icon } from './icons';

/** Less than this is only the edge of the page. */
const WORTH_IT = 48;
const listen = (changed: () => void) => {
  const size = new ResizeObserver(changed);
  size.observe(document.body);
  for (const event of ['scroll', 'resize']) window.addEventListener(event, changed, { passive: true });
  return () => { size.disconnect(); for (const event of ['scroll', 'resize']) window.removeEventListener(event, changed); };
};
const hidden = () => window.scrollY < WORTH_IT && document.documentElement.scrollHeight - window.innerHeight > WORTH_IT;
/** On a computer most pages fit the window, so one that does not has an arrow at the bottom until it is scrolled. */
export const MoreBelow = () => useSyncExternalStore(listen, hidden) && (
  <button type="button" className="more" aria-label={t('More below')} onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })}><Icon name="down" size={22} weight={2.8} /></button>
);
