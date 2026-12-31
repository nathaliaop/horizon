import { inArtifact } from './host';

export type NotifyState = 'on' | 'ask' | 'blocked' | 'unavailable';
export const notifyState = (): NotifyState =>
  inArtifact() || !('Notification' in globalThis) ? 'unavailable'
    : Notification.permission === 'granted' ? 'on' : Notification.permission === 'denied' ? 'blocked' : 'ask';
export const askNotify = async (): Promise<NotifyState> => {
  if (notifyState() === 'ask') await Notification.requestPermission();
  return notifyState();
};
export const notify = async (title: string, body: string): Promise<boolean> => {
  if (notifyState() !== 'on') return false;
  const reg = await navigator.serviceWorker?.getRegistration();
  // Android only allows notifications through a service worker. `renotify` makes one ring even when yesterday's was never swiped away.
  if (reg) await reg.showNotification(title, { body, icon: 'icon.svg', tag: title, renotify: true } as NotificationOptions);
  else new Notification(title, { body, tag: title });
  return true;
};
/** Browsers refuse to vibrate, loudly, before the first tap. */
export const buzz = (ms: number | number[]): void => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch { /* not supported */ } };
