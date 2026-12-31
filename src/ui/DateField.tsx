import { t } from '@/i18n';
import { useState } from 'react';
import { addDays, dateSeen, dayShort, fromKey, MONDAY, monthDayLong, monthLong, monthShort, type DateKey } from '@/domain/dates';
import { monthBy, monthDays, monthGap, monthStart } from '@/domain/past';
import { Icon } from './icons';
import { Btn, Popup } from './kit';

type Zoom = 'days' | 'months' | 'years';
const YEARS = 12;
/**
 * The app's own calendar, so the phone's never shows. It opens over the page in a popup of its own, and a tap on a day closes it.
 * The name on top opens the months and then the years, so a birthday is a few taps away. With no date yet it begins at the years.
 */
export const DateField = ({ label, value, today, min = '2000-01-01', max = '2100-12-31', onPick }: { label: string; value: DateKey | undefined; today: DateKey; min?: DateKey; max?: DateKey; onPick: (date: DateKey) => void }) => {
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [at, setAt] = useState(value ?? today);
  const year = Number(at.slice(0, 4));
  // Pages of twelve years that end with the last one there is.
  const last = Number(max.slice(0, 4)) - Math.floor((Number(max.slice(0, 4)) - year) / YEARS) * YEARS;
  const [before, after] = zoom === 'years' ? [`${last - YEARS + 1}-01-01`, `${last}-12-31`] : zoom === 'months' ? [`${year}-01-01`, `${year}-12-31`] : [monthStart(at), addDays(monthBy(at, 1), -1)];
  const move = (n: number) => setAt(monthBy(at, n * (zoom === 'years' ? 12 * YEARS : zoom === 'months' ? 12 : 1)));
  const [back, next] = zoom === 'years' ? [t('Years before'), t('Years after')] : zoom === 'months' ? [t('Year before'), t('Year after')] : [t('Month before'), t('Month after')];
  const said = value ? dateSeen(value, today) : t('Choose|date');
  const Title = zoom === 'years' ? 'span' : 'button';
  return (
    <div className="date-field">
      <div className="row"><span className="grow name">{label}</span>
        <button type="button" className="field date-btn" data-date={value} aria-haspopup="dialog" aria-label={`${label}: ${said}`} onClick={() => { setAt(value ?? monthBy(today, -30 * 12)); setZoom(value ? 'days' : 'years'); }}>{said}<Icon name="down" size={14} weight={3.2} /></button></div>
      {zoom && <Popup title={label} label={label} onClose={() => setZoom(null)}><div className="calendar">
        <div className="row month-head">
          <Btn square aria-label={back} disabled={before <= min} onClick={() => move(-1)}><Icon name="left" /></Btn>
          <Title {...(zoom === 'years' ? {} : { type: 'button' as const, onClick: () => setZoom(zoom === 'days' ? 'months' : 'years') })} className="grow center month-name">{zoom === 'years' ? `${last - YEARS + 1} – ${last}` : zoom === 'months' ? year : monthLong(at)}</Title>
          <Btn square aria-label={next} disabled={after >= max} onClick={() => move(1)}><Icon name="right" /></Btn>
        </div>
        {zoom === 'years' && <div className="months">{Array.from({ length: YEARS }, (_, i) => last - YEARS + 1 + i).map((y) => (
          <button key={y} type="button" data-year={y} aria-pressed={!!value && y === Number(value.slice(0, 4))} disabled={`${y}-12-31` < min} onClick={() => { setAt(`${y}-01-01`); setZoom('months'); }}>{y}</button>))}</div>}
        {zoom === 'months' && <div className="months">{Array.from({ length: 12 }, (_, i) => {
          const month = monthBy(`${year}-01-01`, i);
          return <button key={month} type="button" data-month={month.slice(0, 7)} aria-pressed={month.slice(0, 7) === value?.slice(0, 7)} disabled={month > max || addDays(monthBy(month, 1), -1) < min} onClick={() => { setAt(month); setZoom('days'); }}>{monthShort(month)}</button>;
        })}</div>}
        {zoom === 'days' && <div className="month">
          {Array.from({ length: 7 }, (_, i) => <span key={i} className="sm muted" aria-hidden="true">{dayShort(addDays(MONDAY, i))}</span>)}
          {monthDays(at).map((date, i) => <button key={date} type="button" data-day={date} aria-label={monthDayLong(date)} aria-pressed={date === value} aria-current={date === today ? 'date' : undefined} disabled={date > max || date < min}
            style={i ? undefined : { gridColumnStart: monthGap(at) + 1 }} onClick={() => { onPick(date); setZoom(null); }}><b>{fromKey(date).getDate()}</b></button>)}
        </div>}
      </div></Popup>}
    </div>
  );
};
