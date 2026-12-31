import { num, t } from '@/i18n';
import { useState } from 'react';
import { dayName, monthDayLong, type DateKey } from '@/domain/dates';
import { totalsOf } from '@/domain/day';
import { firstDay, monthDays, monthStart } from '@/domain/past';
import { OnDay, useDay } from '@/state/day';
import { useHorizon } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Card, Num, Tile } from '@/ui/kit';
import { Page, Section } from '@/ui/Page';
import { CheckInCard } from '@/widgets/day/CheckInCard';
import { CareList, MedList } from '@/widgets/day/DayLists';
import { CaffeineTile, WaterTile } from '@/widgets/day/Drinks';
import { SleepTile } from '@/widgets/day/SleepTile';
import { StepsTile } from '@/widgets/day/Steps';
import { WeightPopup } from '@/widgets/day/WeightPopup';
import { Meals } from '@/widgets/food/Meals';
import { Log } from './Log';
import { Month } from './Month';
import { Training } from './Training';

const WeightTile = () => {
  const { day } = useDay();
  const [open, setOpen] = useState(false);
  return <>
    <Tile tone="lilac" size="wide" height={92} onClick={() => setOpen(true)}><span className="lab">{t('Weight')}</span>{day.weightKg === undefined ? <Num size={26}>{t('Tap to log')}</Num> : <span><Num size={34}>{num(day.weightKg, 1)}</Num> kg</span>}</Tile>
    {open && <WeightPopup onClose={() => setOpen(false)} />}
  </>;
};
/** The same tiles and lists as on the day itself, so what was forgotten is put right the same way. */
const Edit = () => {
  const { day } = useDay();
  const { kcal, protein } = totalsOf(day);
  return <>
    <div className="mosaic span past"><SleepTile /><WaterTile /><CaffeineTile /><StepsTile /><WeightTile /></div>
    <Section id="day-food" side={kcal > 0 ? t('{n} kcal, {p} g protein', { n: num(Math.round(kcal)), p: Math.round(protein) }) : undefined}>{t('Food')}</Section>
    <Meals />
    <Training />
    <Card title={t('Meds and supplements')}><MedList /></Card>
    <Card tone="green" title={t('Well-being')}><CareList /></Card>
    <CheckInCard />
  </>;
};

/** The day to read, until Edit is tapped. */
const Day = () => {
  const { on } = useDay();
  const [editing, setEditing] = useState(false);
  return <>
    <div className="row section-title span"><div className="grow"><h2>{dayName(on)}</h2><span className="muted">{monthDayLong(on)}</span></div>
      <Btn onClick={() => setEditing(!editing)}>{!editing && <Icon name="pen" size={18} />}{editing ? t('See the log') : t('Edit')}</Btn></div>
    {editing ? <Edit /> : <Log />}
  </>;
};

/** Any day gone by: the month to pick it from, and the log of that day below. */
export const History = () => {
  const { state, today } = useHorizon();
  const first = firstDay(state);
  const [picked, setPicked] = useState<DateKey>(today);
  const [at, setAt] = useState(picked);
  const move = (month: DateKey) => {
    setAt(month);
    // The last day of that month there can be anything about.
    const days = monthDays(month).filter((d) => d <= today && d >= first);
    if (monthStart(picked) !== monthStart(month)) setPicked(days.findLast((d) => state.days[d]) ?? days.at(-1) ?? picked);
  };
  return (
    <Page title={t('History')} aside={<Month at={at} picked={picked} onMove={move} onPick={setPicked} />}>
      <OnDay.Provider value={picked}><Day key={picked} /></OnDay.Provider>
    </Page>
  );
};
