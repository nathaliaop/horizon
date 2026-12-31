import { t } from '@/i18n';
import { useEffect, useState } from 'react';
import { clockOf, monthDay, toKey } from '@/domain/dates';
import { useAhead, wristCode, wristOff } from '@/state/ahead';
import { lookAtWatch, onAndroid, pairWatch, unpairWatch, useWatchLink } from '@/state/watch';
import { useHorizon } from '@/state/store';
import { Btn, Card, Line } from '@/ui/kit';

/** The app on the watch gets in with a code, because typing anything longer there is no fun. */
const WristLine = () => {
  const ahead = useAhead();
  const [code, setCode] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const connect = () => { setFailed(false); void wristCode().then((c) => { setCode(c); setFailed(!c); }); };
  return (
    <Line name={t('App on the watch')} sub={failed ? t('That did not work. Try again.') : ahead?.paired ? t('Connected') : code ? t('Type {code} on the watch', { code: `${code.slice(0, 3)} ${code.slice(3)}` }) : t('Water, caffeine, training and meds')}>
      {ahead && (ahead.paired ? <Btn onClick={() => { setCode(null); setFailed(false); void wristOff().then((ok) => setFailed(!ok)); }}>{t('Disconnect')}</Btn> : !code && <Btn onClick={connect}>{t('Connect')}</Btn>)}
    </Line>
  );
};
/** Whether the small Android app is bringing the watch into the cloud. */
export const WatchLinkCard = () => {
  const link = useWatchLink();
  const { today } = useHorizon();
  const [failed, setFailed] = useState(false);
  useEffect(() => { void lookAtWatch(); }, []);
  const phone = onAndroid();
  const act = (work: () => Promise<boolean>) => { setFailed(false); void work().then((ok) => setFailed(!ok)); };
  const last = link?.at ? new Date(link.at) : null;
  const when = last && (toKey(last) === today ? clockOf(last) : monthDay(toKey(last)));
  return (
    <Card className="rows">
      <Line name={t('Sleep, steps and weight')} sub={failed ? t('That did not work. Try again.') : when ? t('Last at {time}', { time: when }) : link?.paired ? t('Waiting for the first data') : phone ? t('Needs the horizon app from Google Play') : t('Connect on your Android phone')}>
        {link && (link.paired ? <Btn onClick={() => act(unpairWatch)}>{t('Disconnect')}</Btn> : phone && <Btn onClick={() => act(pairWatch)}>{t('Connect')}</Btn>)}
      </Line>
      <WristLine />
    </Card>
  );
};
