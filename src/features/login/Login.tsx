import { t } from '@/i18n';
import { useState } from 'react';
import { FIRST_HERO } from '@/domain/game/hero';
import { withGoogle, withLink } from '@/ports/cloud';
import { asGuest, sync, useAccount } from '@/state/cloud';
import { StoryScene } from '@/ui/art/story';
import { Btn, Card } from '@/ui/kit';

const Google = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z" /><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 32 47 24.500z" /><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-5 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>
);

/** The way into the owner's account. Anyone may knock, and the server opens it for one address only. As the `door` it stands before the app, and lets a guest past. */
export const Login = ({ door = false }: { door?: boolean }) => {
  const account = useAccount();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<'sent' | 'failed' | null>(null);
  const checking = account.at === 'checking';
  const why = said === 'failed' || (!said && account.why === 'failed') ? t('That did not work. Try again.')
    : said ? null
      : account.why === 'refused' ? t('This account cannot open this horizon.')
        : account.why === 'ended' ? t('Your session ended. Sign in to see your days again.')
        : account.why === 'unreachable' ? t('Could not reach the server.') : null;
  const google = async () => { setBusy(true); setSaid(null); const left = await withGoogle().catch(() => false); if (!left) { setBusy(false); setSaid('failed'); } };
  const link = async () => { setBusy(true); setSaid(null); const sent = await withLink(email.trim()).catch(() => false); setBusy(false); setSaid(sent ? 'sent' : 'failed'); };
  return (
    <main className="stack">
      <h1>{t('Sign in')}</h1>
      <Card>
        <StoryScene of="refuge" look={FIRST_HERO.look} />
        {checking ? <p role="status" className="told">{t('Opening…')}</p> : <div className="stack" style={{ marginTop: 14 }}>
          {why && <p role="alert"><b>{why}</b></p>}
          {account.why === 'unreachable' && !said && <Btn fill onClick={() => void sync()}>{t('Try again')}</Btn>}
          <Btn kind="main" big fill disabled={busy} onClick={() => void google()}><span className="glogo"><Google /></span>{t('Continue with Google')}</Btn>
          <form className="stack" onSubmit={(e) => { e.preventDefault(); void link(); }}>
            <input className="field" type="email" required autoComplete="email" placeholder={t('Your email')} aria-label={t('Your email')} value={email} onChange={(e) => { setEmail(e.target.value); setSaid(null); }} />
            <Btn type="submit" fill disabled={busy || !email.trim()}>{t('Email me a link')}</Btn>
          </form>
          {said === 'sent' && <p role="status">{t('Link sent. Open it on this device, in this browser.')}</p>}
          {door ? <Btn kind="soft" fill onClick={asGuest}>{t('Use without an account')}</Btn> : <p className="sm muted">{t('Only the owner of this horizon has an account. Without one, everything stays on this device.')}</p>}
        </div>}
      </Card>
    </main>
  );
};
