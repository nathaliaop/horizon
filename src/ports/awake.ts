/** Keeps the screen on while a workout is being followed. Returns the way to let it sleep again. */
export const stayAwake = (): (() => void) => {
  let lock: WakeLockSentinel | null = null;
  let over = false;
  const ask = async () => {
    try {
      if (document.visibilityState !== 'visible') return;
      const got = await navigator.wakeLock?.request('screen');
      if (over) await got?.release(); else lock = got ?? null;
    } catch { /* not allowed here: the screen just follows the phone's own rule */ }
  };
  const back = () => { void ask(); };
  void ask();
  // The phone drops the lock whenever the app is left.
  document.addEventListener('visibilitychange', back);
  return () => { over = true; document.removeEventListener('visibilitychange', back); void lock?.release().catch(() => undefined); };
};
