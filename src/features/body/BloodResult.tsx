import { sideOf, type BloodRow, type Range } from '@/domain/blood';
import { dateSeen, monthYear, type DateKey } from '@/domain/dates';
import { num, say, t } from '@/i18n';
import { Card, Popup } from '@/ui/kit';
import { BLOOD_ABOUT } from './bloodAbout';

const shown = (n: number, digits: number) => num(n, n % 1 ? digits : 0);
/** Where the result falls beside its range: the usual part in the middle, or at one end when the range is open. */
const placeOf = (now: number, { from, to }: Range): { at: number; band: [number, number] } => {
  const keep = (n: number) => Math.min(97, Math.max(3, n));
  if (from !== undefined && to !== undefined) return { at: keep(25 + ((now - from) / (to - from)) * 50), band: [25, 75] };
  return to !== undefined ? { at: keep((now / to) * 66), band: [0, 66] } : { at: keep((now / (from ?? 1)) * 40), band: [40, 100] };
};
/** Its words are always beside it, so a screen reader skips it. No red or green: the dot is orange only outside the range. */
const RangeBar = ({ row }: { row: BloodRow }) => {
  if (!row.range) return null;
  const { at, band } = placeOf(row.now, row.range);
  return <span className={`range-bar${sideOf(row) === 'in' ? '' : ' off'}`} aria-hidden="true"><i style={{ left: `${band[0]}%`, width: `${band[1] - band[0]}%` }} /><b style={{ left: `${at}%` }} /></span>;
};
const SIDE = { below: 'Below your lab’s range', above: 'Above your lab’s range' } as const;
/** One result in the list. A tap says what it is. Its own date only shows when it is from an older test than the one on the card. */
export const BloodLine = ({ row: r, test, onOpen }: { row: BloodRow; test: DateKey | undefined; onOpen: () => void }) => {
  const side = sideOf(r);
  const under = side === 'below' || side === 'above' ? t(SIDE[side]) + (r.on === test ? '' : ` · ${monthYear(r.on)}`) : r.on !== test ? monthYear(r.on) : r.before && t('before {x}, {date}', { x: shown(r.before.value, r.digits), date: monthYear(r.before.on) });
  return (
    <button type="button" className="line blood-line" onClick={onOpen}>
      <span className="grow"><b className="name">{say(r.name)}</b>
        {under && <span className="sm muted">{under}</span>}</span>
      <span className="blood-now"><b className="nowrap">{shown(r.now, r.digits)} {r.unit}</b><RangeBar row={r} /></span>
    </button>
  );
};
/** Every result of one kind. Each opens its own popup over this one. */
export const BloodGroupPopup = ({ name, rows, test, onOpen, onClose }: { name: string; rows: readonly BloodRow[]; test: DateKey | undefined; onOpen: (r: BloodRow) => void; onClose: () => void }) => (
  <Popup title={say(name)} label={say(name)} onClose={onClose}>
    <Card><div className="measures">{rows.map((r) => <BloodLine key={r.id} row={r} test={test} onOpen={() => onOpen(r)} />)}</div></Card>
  </Popup>
);
export const BloodResultPopup = ({ row: r, today, onClose }: { row: BloodRow; today: DateKey; onClose: () => void }) => {
  const name = say(r.name);
  const { from, to } = r.range ?? {};
  const side = sideOf(r);
  const one = (n: number) => shown(n, r.digits);
  const range = from !== undefined && to !== undefined ? t('{a} to {b}', { a: one(from), b: one(to) }) : to !== undefined ? t('up to {n}', { n: one(to) }) : from !== undefined ? t('{n} or more', { n: one(from) }) : null;
  return (
    <Popup title={name} label={name} onClose={onClose}>
      <Card>
        <div className="stack">
          <p>{t(BLOOD_ABOUT[r.id])}</p>
          <span><b style={{ fontSize: 22 }}>{one(r.now)} {r.unit}</b> <span className="sm muted">{dateSeen(r.on, today)}</span>
            {r.before && <><br /><span className="sm muted">{t('before {x}, {date}', { x: one(r.before.value), date: monthYear(r.before.on) })}</span></>}</span>
          {range && <div><RangeBar row={r} /><span className="sm">{t('Your lab’s range: {x}', { x: range })}</span></div>}
          {(side === 'below' || side === 'above') && <p className="sm"><b>{t(SIDE[side])}.</b> {t('Outside the range is not always a problem. Ask your doctor what it means for you.')}</p>}
        </div>
      </Card>
    </Popup>
  );
};
