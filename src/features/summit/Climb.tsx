import { say, t } from '@/i18n';
import { useState } from 'react';
import { daysBetween } from '@/domain/dates';
import { useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { Page, SummitTabs } from '@/ui/Page';
import { DidYouKnow } from './DidYouKnow';
import { TrailMap, TrailMaps } from './TrailMap';
import { StoryCard } from './Story';

export const Climb = () => {
  const { state, today, journey } = useHorizon();
  const open = journey.regions.filter((r) => r.openedOn);
  const [key, setKey] = useState(() => (open.find((r) => r.stamps < 5 && r === open.at(-1)) ?? open.at(-1))?.key ?? '');
  const region = journey.regions.find((r) => r.key === key) ?? journey.regions[0]!;
  const world = journey.regions.filter((r) => r.lap === region.lap);
  const Maps = useWide() ? TrailMaps : TrailMap;
  return (
    <Page tabs={<SummitTabs at="climb" />} title={t('Summit')} name={say('Climb')} side={t('Day {n}', { n: daysBetween(state.startedOn, today) + 1 })} aside={<StoryCard />}>
      <Maps region={region} world={world} onRegion={setKey} />
      <DidYouKnow />
    </Page>
  );
};
