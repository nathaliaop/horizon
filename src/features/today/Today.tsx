import { t } from '@/i18n';
import { dayName, monthDayLong } from '@/domain/dates';
import { useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { Card } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { CheckInCard } from '@/widgets/day/CheckInCard';
import { CareList, MedList } from '@/widgets/day/DayLists';
import { CaffeineTile, WaterTile } from '@/widgets/day/Drinks';
import { SleepTile } from '@/widgets/day/SleepTile';
import { StepsTile } from '@/widgets/day/Steps';

export const Today = () => {
  const { today } = useHorizon();
  const wide = useWide();
  const tiles = <div className="mosaic day"><SleepTile /><WaterTile /><CaffeineTile /><StepsTile /></div>;
  const lists = <><Card title={t('Meds and supplements')}><MedList /></Card><Card tone="green" title={t('Well-being')}><CareList /></Card></>;
  return (
    <Page title={dayName(today)} side={monthDayLong(today)} {...(wide && { flow: 'three fits' })}>
      {/* A computer has room for the whole check-in, so it stays open there. */}
      {wide ? <>
        {tiles}
        <div className="stack">{lists}</div>
        <CheckInCard whole />
      </> : <>{tiles}{lists}<CheckInCard /></>}
    </Page>
  );
};
