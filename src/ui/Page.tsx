import { num, t } from '@/i18n';
import { createContext, useContext, type ReactNode } from 'react';
import type { Route } from '@/domain/game/trail';
import { go } from '@/state/router';
import { Seg } from './kit';

export const metres = (n: number): string => num(Math.round(n));
/** How the screens of a section share one page on a computer: one under the other, or one at a time beside a list of them. */
type Together = 'rows' | 'desk';
const InSection = createContext<Together | null>(null);
/** A whole section on one page, in place of its tabs. */
export const WholeSection = ({ title, as, beside, children }: { title: string; as: Together; beside?: ReactNode; children: ReactNode }) => (
  <main className={as}>
    <div className="title whole"><h1>{title}</h1></div>
    {beside}
    <InSection.Provider value={as}>{children}</InSection.Provider>
  </main>
);
interface PageProps {
  title: string;
  /** Its own name when the whole section is on one page, if the title is the section's. */
  name?: string;
  /** How it lies on a wide screen, when columns do not suit it. */
  flow?: 'one' | 'two' | 'three' | 'three fits' | 'cardio';
  /** What comes first. With room to spare it stays on the left, beside the rest. */
  aside?: ReactNode;
  tabs?: ReactNode; side?: ReactNode; children: ReactNode;
}
/** Title row, the menu of the section if it has one, plus the single column every screen flows in. */
export const Page = ({ title, name = title, side, tabs, flow, aside, children }: PageProps) => {
  const together = useContext(InSection);
  const parts = <>{aside && <div className="aside">{aside}</div>}<div className={flow ? `flow ${flow}` : 'flow'}>{children}</div></>;
  if (together) return <section><div className="title"><h2>{name}</h2>{side && <span>{side}</span>}</div>{parts}</section>;
  return <main><div className="title"><h1>{title}</h1>{side && <span>{side}</span>}</div>{tabs}{parts}</main>;
};
export const Section = ({ children, side, id }: { children: ReactNode; side?: ReactNode; id?: string }) => (
  <div id={id} className="between section-title span"><h2>{children}</h2>{side && <span>{side}</span>}</div>
);
export const TrainTabs = ({ at }: { at: Route }) => (
  <Seg className="tabs" label={t('Training')} value={at} onPick={go} options={[{ value: 'strength', label: 'Strength' }, { value: 'stability', label: 'Stability' }, { value: 'running', label: 'Cardio' }]} />
);
export const SummitTabs = ({ at }: { at: Route }) => (
  <Seg className="tabs" label={t('Summit')} value={at} onPick={go} options={[{ value: 'climb', label: 'Climb' }, { value: 'sheet', label: 'Sheet' }]} />
);
export const BodyTabs = ({ at }: { at: Route }) => (
  <Seg className="tabs" label={t('Body')} value={at} onPick={go} options={[{ value: 'body', label: 'Trends' }, { value: 'blood', label: 'Blood tests' }, { value: 'photos', label: 'Photos' }]} />
);
