import { useSyncExternalStore } from 'react';

/** Less than this is only the edge of the page. */
const WORTH_IT = 48;
const listen = (changed: () => void) => {
  const size = new ResizeObserver(changed);
  size.observe(document.body);
  for (const event of ['scroll', 'resize']) window.addEventListener(event, changed, { passive: true });
  return () => { size.disconnect(); for (const event of ['scroll', 'resize']) window.removeEventListener(event, changed); };
};
const cut = () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY > WORTH_IT;
/** On a computer most pages fit the window, so one that does not fades out at the foot until its end is reached. */
export const MoreBelow = () => useSyncExternalStore(listen, cut) && <div className="more" aria-hidden="true" />;
