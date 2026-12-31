import { notifyState } from './notify';

const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const same = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);
/** This device's own address for messages from the server. Null when it has none, or they have not allowed any. */
export const pushAddress = async (key: string): Promise<PushSubscriptionJSON | null> => {
  if (!key || notifyState() !== 'on' || !('serviceWorker' in navigator) || !('PushManager' in globalThis)) return null;
  try {
    const { pushManager } = (await navigator.serviceWorker.getRegistration()) ?? {};
    if (!pushManager) return null;
    const old = await pushManager.getSubscription();
    if (old && same(old.options.applicationServerKey, bytes(key))) return old.toJSON();
    await old?.unsubscribe();
    return (await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) })).toJSON();
  } catch { return null; }
};
