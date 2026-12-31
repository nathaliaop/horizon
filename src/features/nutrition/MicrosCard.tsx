import { num, say, t } from '@/i18n';
import { MICRO_GOALS, microWeek, type MicroId } from '@/domain/micros';
import { useHorizon } from '@/state/store';
import { Bar, Card } from '@/ui/kit';

const LIST: readonly { id: MicroId; name: string; unit: string; color: string }[] = [{ id: 'fibre', name: 'Fibre', unit: 'g', color: '#3FB6A1' }, { id: 'calcium', name: 'Calcium', unit: 'mg', color: '#5B9BD8' }, { id: 'iron', name: 'Iron', unit: 'mg', color: '#E8584F' }];
/** Fibre, calcium and iron, as an average: one day alone says little about them. */
export const MicrosCard = () => {
  const { state, today } = useHorizon();
  const week = microWeek(state, today);
  return (
    <Card title={t('Micros')} side={week.days ? t('average of {n} days', { n: week.days }) : undefined} className="micros">
      {!week.days ? <p>{t('The average starts tomorrow, with what you eat today.')}</p> : LIST.map((m) => (
        <div key={m.id} className="line" style={{ '--bar': m.color } as React.CSSProperties}>
          <span className="between"><b>{say(m.name)}</b><span><b>{num(Math.round(week.average[m.id]))} {m.unit}</b> {t('of {n}', { n: `${num(MICRO_GOALS[m.id])} ${m.unit}` })}</span></span>
          <Bar value={week.average[m.id] / MICRO_GOALS[m.id]} />
          {week.from[m.id].length > 0 && <span className="sm muted">{t('Most from {x}', { x: week.from[m.id].map((f) => (say(f).split(',')[0] ?? '').toLowerCase()).join(` ${t('and')} `) })}</span>}
        </div>
      ))}
      {week.unknown > 0 && <p className="sm muted">{t('{n} foods without these numbers are not counted.', { n: week.unknown })}</p>}
    </Card>
  );
};
