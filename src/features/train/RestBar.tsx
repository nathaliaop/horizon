import { t } from '@/i18n';
import { stopwatch } from '@/domain/dates';
import { go } from '@/state/router';
import { Icon } from '@/ui/icons';
import { Num } from '@/ui/kit';
import { restTimer } from './rest';

/** The rest countdown above the menu, on every screen, until the next set or until she closes it. */
export const RestBar = () => {
  const rest = restTimer.use();
  if (!rest.running && !rest.over) return null;
  return (
    <div className="rest-bar"><div className={`rest ${rest.over ? 'over' : ''}`}>
      <button type="button" className="row grow" onClick={() => go('strength')}>{rest.over ? <><Icon name="check" size={22} weight={3.2} /><b className="grow">{t('Rest is over')}</b></> : <><b className="grow">{t('Rest')}</b><Num size={26}>{stopwatch(rest.left)}</Num></>}</button>
      <button type="button" className="skip" aria-label={t('Stop the rest')} onClick={() => restTimer.reset()}><Icon name="x" size={20} weight={3} /></button>
    </div></div>
  );
};
