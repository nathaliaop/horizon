import { t } from '@/i18n';
import { useState } from 'react';
import { setRace } from '@/domain/actions';
import { monthDay, monthDayLong } from '@/domain/dates';
import { getMine } from '@/domain/mine';
import { raceView } from '@/domain/race';
import { run, useHorizon } from '@/state/store';
import { Flag, Ground } from '@/ui/art/shapes';
import { DateField } from '@/ui/DateField';
import { Btn, Card, Fact, Popup, Tile } from '@/ui/kit';

/** The owner's has a name and a place. Anyone else's is just the race they train for. */
export const raceName = () => getMine().race || t('Your race');
const RacePopup = ({ onClose }: { onClose: () => void }) => {
  const { state, today } = useHorizon();
  const r = raceView(state, today);
  const [date, setDate] = useState(r.date);
  return (
    <Popup title={raceName()} label={raceName()} onClose={onClose}>
      <Card>
        <DateField label={t('Race day')} value={date} today={today} min={today} onPick={setDate} />
        <p className="sm muted" style={{ marginTop: 10 }}>{getMine().race ? t('It is usually the first Sunday of December. Put the real date here once it is announced.') : t('Put the date of your race here. Until then, the plan counts to the first Sunday of December.')}</p>
      </Card>
      <p style={{ margin: '0 4px' }}>{r.spare >= 0 ? t('Your plan reaches 18 km with {n} weeks to spare. Good for a cold, a trip or repeating a hard week.', { n: r.spare }) : t('At this pace your plan needs {n} more weeks than you have.', { n: -r.spare })} {t('The last two weeks get shorter, so you arrive rested.')}</p>
      {!r.expected && <Btn big onClick={() => { run(setRace(null)); onClose(); }}>{t('Back to the expected date')}</Btn>}
      <Btn kind="main" big onClick={() => { run(setRace(date)); onClose(); }}>{t('Save the date')}</Btn>
    </Popup>
  );
};
/** How far away the 18 km are. */
export const RaceCard = () => {
  const { state, today } = useHorizon();
  const [open, setOpen] = useState(false);
  const r = raceView(state, today);
  const short = r.days < 14;
  return (
    <>
      <Tile tone="night" box="0 0 358 132" height={132} onClick={() => setOpen(true)} art={<><Ground d="M186 112C214 78 262 78 300 62 326 52 346 58 364 50V140H200Z" fill="#6B4FC0" />
        {/* A little church by a lake: four waves and a tall one. */}
        {getMine().race && <Ground d="M214 92C214 74 228 74 228 92 228 72 244 72 244 92 244 56 274 56 274 92 274 72 290 72 290 92 290 74 304 74 304 92Z" fill="#FFF6E3" />}
        <Flag x={326} y={92} fill="#FFCF5C" />
        <Ground d="M184 140C184 98 232 88 364 90V140Z" fill="#6FC3E0" />
        <path d="M214 108h34M262 104h26M300 114h40M216 126h28M262 124h40" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" /></>}>
        <Fact label={`${raceName()}, 18 km`} value={short ? r.days : r.weeks} unit={short ? (r.days === 1 ? t('day to go') : t('days to go')) : t('weeks to go')} />
        <span className="sm" style={{ marginTop: 'auto' }}>{r.expected && !getMine().race ? t('Tap to set the date') : r.signUps ? t('Check if sign-ups are open') : r.expected ? t('Expected {date}', { date: monthDay(r.date) }) : monthDayLong(r.date)}</span>
      </Tile>
      {open && <RacePopup onClose={() => setOpen(false)} />}
    </>
  );
};
