import { num, t } from '@/i18n';
import { useState } from 'react';
import { logSteps } from '@/domain/actions';
import { monthDay } from '@/domain/dates';
import { stepsWeek } from '@/domain/day';
import { useDay } from '@/state/day';
import { Sticker } from '@/ui/art/stickers';
import { Bar, Btn, Num, Popup, Tile } from '@/ui/kit';

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 5);
/** Moving outside of training. The goal is the week's average, so one still day is no problem. */
export const StepsTile = () => {
  const { state, day, on, past } = useDay();
  const [open, setOpen] = useState(false);
  const { average, days } = stepsWeek(state, on);
  const goal = state.targets.steps;
  return <>
    <Tile tone="aqua" size="wide" height={132} onClick={() => setOpen(true)} box="0 0 358 128" fit="xMaxYMax meet" art={<Sticker id="steps" x={308} y={62} s={1.25} turn={-6} done={false} ahead={false} />}>
      <span className="lab">{t('Steps')}</span>
      {day.steps === undefined ? <Num size={26}>{t('Tap to log')}</Num> : <span><Num size={38}>{num(day.steps)}</Num> {!past && <span className="sm">{t('today')}</span>}</span>}
      <Bar value={average / goal} style={{ width: '68%', margin: '8px 0 6px' }} />
      <span className="sm">{days ? t(past ? '{n} a day that week, goal {m}' : '{n} a day this week, goal {m}', { n: num(average), m: num(goal) }) : t('Goal {x}', { x: num(goal) })}</span>
    </Tile>
    {open && <StepsPopup onClose={() => setOpen(false)} />}
  </>;
};
const StepsPopup = ({ onClose }: { onClose: () => void }) => {
  const { day, on, past, run } = useDay();
  const [text, setText] = useState(String(day.steps ?? ''));
  const name = past ? monthDay(on) : t('Today');
  const save = () => { const n = text ? Number(text) : null; if (n !== (day.steps ?? null)) run(logSteps(n, on)); onClose(); };
  return (
    <Popup title={t('Steps')} label={t('Steps')} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label className="row"><b className="grow">{name}</b><input className="field" style={{ width: 150, textAlign: 'center' }} inputMode="numeric" autoComplete="off" aria-label={`${t('Steps')}, ${name}`} placeholder="0" value={text} onChange={(e) => setText(digits(e.target.value))} /></label>
        <Btn kind="main" big type="submit">{t('Save')}</Btn>
      </form>
    </Popup>
  );
};
