import { num, t } from '@/i18n';
import { useState, type ReactNode } from 'react';
import { totalsOf } from '@/domain/day';
import { useHorizon } from '@/state/store';
import { useWide } from '@/state/wide';
import { MacroArt } from '@/ui/art/food';
import type { Tone } from '@/ui/art/scenes';
import { Bowl, Sun } from '@/ui/art/shapes';
import { Bar, Fact, Num, Tile } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { Meals } from '@/widgets/food/Meals';
import { NutrientPopup, type Nutrient } from './NutrientPopup';
import { MicrosCard } from './MicrosCard';
import { WeekCard } from './WeekCard';

/** What is left of it, like the calories. A limit is not something to use up, so that one shows what was eaten. */
const Macro = ({ tone, name, value, goal, limit = false, art, onClick }: { onClick: () => void; tone: Tone; name: string; value: number; goal: number; limit?: boolean; art: ReactNode }) => {
  const left = Math.round(goal - value);
  return <Tile tone={tone} art={art} onClick={onClick}><Fact label={name} value={limit ? Math.round(value) : Math.abs(left)} unit={limit ? `/ ${goal} g` : left >= 0 ? t('g left') : t('g over')} size={!limit && Math.abs(left) >= 100 ? 28 : 36} /><Bar value={value / goal} style={{ marginTop: 8 }} /></Tile>;
};

export const Nutrition = () => {
  const { day } = useHorizon();
  const [detail, setDetail] = useState<Nutrient | null>(null);
  const wide = useWide();
  const total = totalsOf(day);
  const goals = day.targets;
  const left = Math.round(goals.kcal - total.kcal);
  const totals = <>
      <Tile tone="green" onClick={() => setDetail('kcal')} height={wide ? 184 : 208} box={wide ? '-70 0 428 208' : '0 0 358 208'} art={<><Sun x={268} y={104} r={78} fill="var(--halo)" /><Bowl x={268} y={112} s={0.9} /></>}>
        <span className="lab">{left >= 0 ? t('Left to eat') : t('Over your target')}</span><Num size={left <= -1000 || left >= 1000 ? 48 : 84}>{num(Math.abs(left))}</Num><span>{t('kcal of {n}', { n: num(goals.kcal) })}</span>
        <Bar value={total.kcal / goals.kcal} style={{ marginTop: 14, width: 128 }} />
      </Tile>
      <div className="mosaic">
        <Macro tone="coral" name={t('Protein')} value={total.protein} goal={goals.protein} art={MacroArt.protein} onClick={() => setDetail('protein')} />
        <Macro tone="yellow" name={t('Carbs')} value={total.carbs} goal={goals.carbs} art={MacroArt.carbs} onClick={() => setDetail('carbs')} />
        <Macro tone="aqua" name={t('Fat')} value={total.fat} goal={goals.fat} art={MacroArt.fat} onClick={() => setDetail('fat')} />
        <Macro tone="pink" name={t('Added sugar|tile')} value={total.sugar} goal={goals.sugar} limit art={MacroArt.sugar} onClick={() => setDetail('sugar')} />
      </div>
  </>;
  return (
    <Page title={t('Nutrition')} {...(wide && { flow: 'three fits' })}>
      {/* On a computer each thing keeps its own column, however much was logged. */}
      {wide ? <><div className="stack">{totals}</div><div className="stack"><Meals /></div><div className="stack"><WeekCard /><MicrosCard /></div></> : <>{totals}<Meals /><MicrosCard /></>}
      {detail && <NutrientPopup of={detail} onClose={() => setDetail(null)} />}
    </Page>
  );
};
