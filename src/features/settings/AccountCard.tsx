import { t } from '@/i18n';
import { clockOf } from '@/domain/dates';
import { leave, sync, useAccount } from '@/state/cloud';
import { Btn, Card, Line } from '@/ui/kit';

/** Whether the cloud has everything, the backup email, and the way out. */
export const AccountCard = () => {
  const { synced, behind, mineIs } = useAccount();
  return (
    <Card className="rows">
      <Line name={behind ? t('Waiting to save to the cloud') : t('Saved in the cloud')} sub={synced ? t('Last at {time}', { time: clockOf(new Date(synced)) }) : undefined}>{behind && <Btn onClick={() => void sync()}>{t('Try again')}</Btn>}</Line>
      {mineIs && <Line name={t('Your own names and texts')} sub={mineIs === 'missing' ? t('The server has no {x}', { x: 'ADMIN_JSON' }) : t('The server cannot read {x}', { x: 'ADMIN_JSON' })} />}
      <Line name={t('Backup by email')} sub={t('On Sundays, if anything changed')} />
      <Line name={t('Sign out')} sub={t('Your days stay on this device')}><Btn onClick={() => void leave()}>{t('Sign out')}</Btn></Line>
    </Card>
  );
};
