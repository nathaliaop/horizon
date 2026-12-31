import { t } from '@/i18n';
import { assessmentsOf } from '@/domain/body';
import { useHorizon } from '@/state/store';
import { Page } from '@/ui/Page';
import { BloodCard } from './BloodCard';
import { Composition } from './Composition';
import { KeepCard } from './KeepCard';
import { Patterns } from './Patterns';
import { PhotosCard } from './Photos';
import { Trend } from './Trend';
import { WeightTile } from './WeightTile';

/** Body on a computer: everything on one page, with nothing behind a tab. Three columns that end together, and the blood test from side to side under them, so no space is left empty. */
export const BodyDesk = () => {
  const { state } = useHorizon();
  // The two methods never agree, so fat and lean follow the one they have used the most.
  const method = assessmentsOf(state, 'BIA').length > assessmentsOf(state, 'Skinfold').length ? 'BIA' : 'Skinfold';
  return (
    <Page title={t('Body')} flow="three">
      <div className="stack beside"><WeightTile /><Trend method={method} /></div>
      <div className="stack method-side"><Composition method="Skinfold" /></div>
      <div className="stack method-side"><Composition method="BIA" /></div>
      <div className="stack under"><KeepCard /><Patterns /></div>
      <div className="stack blood-wide"><BloodCard /></div>
      <PhotosCard />
    </Page>
  );
};
