import { t } from '@/i18n';
import { useEffect, useState } from 'react';
import { clockOf, monthDayLong, toKey } from '@/domain/dates';
import { saveBackup } from '@/ports/backup';
import { copyText, goBackTo, listCopies, type Copy } from '@/state/cloud';
import { Btn, Line, Popup } from '@/ui/kit';

const keyOf = (c: Copy) => toKey(new Date(c.at));
const when = (c: Copy) => t('{date}, {time}', { date: monthDayLong(keyOf(c)), time: clockOf(new Date(c.at)) });
const inside = ({ counts: n }: Copy) => n && [
  n.days === 1 ? t('1 day') : t('{n} days', { n: n.days }), n.meals === 1 ? t('1 meal') : t('{n} meals', { n: n.meals }), n.lifts === 1 ? t('1 workout') : t('{n} workouts', { n: n.lifts }),
].join(', ');

/** Every way back to an earlier state: the copies the server keeps, and a file. */
export const CopiesPopup = ({ onFile, onClose }: { onFile: () => void; onClose: () => void }) => {
  const [copies, setCopies] = useState<Copy[] | null | 'asking'>('asking');
  const [picked, setPicked] = useState<Copy | null>(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const look = () => { setCopies('asking'); void listCopies().then(setCopies); };
  useEffect(look, []);
  const pick = (c: Copy | null) => { setSaid(''); setPicked(c); };
  const work = async (job: () => Promise<string>) => { setBusy(true); setSaid(''); setSaid(await job()); setBusy(false); };
  const back = (c: Copy) => work(async () => {
    if (!await goBackTo(c.id)) return t('That did not work. Try again.');
    setPicked(null);
    look();
    return t('Back to how it was on {date}', { date: monthDayLong(keyOf(c)) });
  });
  const download = (c: Copy) => work(async () => {
    const text = await copyText(c.id);
    if (text === null) return t('That did not work. Try again.');
    return await saveBackup(`horizon-${keyOf(c)}.json`, text) ? t('Backup from {date}', { date: monthDayLong(keyOf(c)) }) : t('Nothing was saved');
  });
  return (
    <Popup title={t('Restore')} label={t('Restore')} onClose={onClose}>
      {said && <p role="status">{said}</p>}
      {picked ? <>
        <div><b>{when(picked)}</b>{picked.counts && <p className="sm">{inside(picked)}</p>}</div>
        <p>{t('Go back to how it was then? What you wrote after that leaves the app. It is copied first, so you can come back.')}</p>
        <div className="cols2"><Btn disabled={busy} onClick={() => pick(null)}>{t('Not now')}</Btn><Btn kind="main" disabled={busy} onClick={() => void back(picked)}>{busy ? t('One moment') : t('Restore')}</Btn></div>
        <Btn kind="soft" disabled={busy} onClick={() => void download(picked)}>{t('Save it as a file')}</Btn>
      </> : <>
        <Btn onClick={onFile}>{t('Choose a file')}</Btn>
        {copies === 'asking' ? <p className="muted">{t('One moment')}</p>
          : copies === null ? <><p>{t('The server did not answer. Try again in a moment')}</p><Btn onClick={look}>{t('Try again')}</Btn></>
          : copies.length === 0 ? <p>{t('There are no daily copies yet. The first one is made tomorrow morning.')}</p>
          : <><p className="sm">{t('Or a copy the server made, one for each day something changed, for 14 days:')}</p><div className="rows">{copies.map((c) => <Line key={c.id} name={when(c)} sub={inside(c)}><Btn aria-label={t('See {x}', { x: when(c) })} onClick={() => pick(c)}>{t('See')}</Btn></Line>)}</div></>}
      </>}
    </Popup>
  );
};
