import { say, t } from '@/i18n';
import { landmarkBelow } from '@/domain/game/landmarks';
import { useHorizon } from '@/state/store';
import { Card } from '@/ui/kit';
import { metres } from '@/ui/Page';

/** The last real height the skills climbed past, and one true thing about it. */
export const DidYouKnow = () => {
  const { journey } = useHorizon();
  const at = landmarkBelow(journey.altitude);
  if (!at) return null;
  const [before, after] = say(at.fact).split('{place}');
  return (
    <Card title={t('Did you know?')} className="span know">
      <p>{before}<b>{say(at.name)}</b> ({metres(at.metres)} m){after}</p>
    </Card>
  );
};
