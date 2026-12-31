import { t } from '@/i18n';
import { Icon, type IconName } from '@/ui/icons';
import { Card, Popup } from '@/ui/kit';

/** What every icon of the calendar means, the same on any day. */
export const IconsPopup = ({ onClose }: { onClose: () => void }) => {
  const list = (rows: readonly (readonly [IconName, string, string])[]) => (
    <ul className="log goals">{rows.map(([icon, name, how]) => <li key={icon}><Icon name={icon} size={24} /><div><b>{name}</b><span className="sm muted">{how}</span></div></li>)}</ul>
  );
  return (
    <Popup title={t('What the icons mean')} label={t('What the icons mean')} onClose={onClose}>
      <Card title={t('Goals reached')}>
        {list([
          ['moon', t('Sleep'), t('You slept your goal or more')],
          ['bowl', t('Calories'), t('From 80% of your goal to 150 kcal over it, counted once the day is over')],
          ['drumstick', t('Protein'), t('You reached your protein goal')],
          ['bell', t('Training'), t('You lifted or did cardio')],
          ['drop', t('Water'), t('You reached your water goal')],
          ['foot', t('Steps'), t('You reached your step goal')],
        ])}
      </Card>
      <Card title={t('Beside the date')}>
        {list([
          ['flag', t('Climb event'), t('Something happened on your climb')],
          ['scale', t('Assessment or blood test'), t('You added its results for that day')],
        ])}
      </Card>
      <p className="muted" style={{ margin: '0 4px' }}>{t('The more goals you reach, the deeper the purple. Each day counts with the goals it had. Tap a day to see its numbers.')}</p>
    </Popup>
  );
};
