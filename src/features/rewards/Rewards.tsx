import { say, t } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { addDays, dayName } from '@/domain/dates';
import { journeyOf, rewardBetween, type DayClimb, type Moment } from '@/domain/game/journey';
import { skillOf } from '@/domain/game/skills';
import type { SkillId } from '@/domain/types';
import { buzz } from '@/ports/notify';
import { go, type Route } from '@/state/router';
import { closeRecap, onReward, useHorizon } from '@/state/store';
import { Confetti } from './Confetti';
import { MomentArt } from './MomentArt';

const RANK: Record<Moment['kind'], number> = { region: 1, stamp: 2, die: 3, landmark: 4 };
const byWeight = (list: readonly Moment[]) => [...list].sort((a, b) => RANK[a.kind] - RANK[b.kind]);
const KICKER: Record<Moment['kind'], string> = { region: 'New region', stamp: 'Trail stamp', die: 'Skill up', landmark: 'Landmark' };

interface News { art?: Moment; label: string; title: string; to: Route }
const newsOf = (list: readonly Moment[]): News | null => {
  const [main, ...rest] = byWeight(list);
  return main ? { art: main, label: say(KICKER[main.kind]), title: rest.length ? t('{x}, and {n} more', { x: main.title, n: rest.length }) : main.title, to: 'climb' } : null;
};
/** The two skills a day built the most. */
const grownOn = (day: DayClimb | undefined): SkillId[] => {
  const sum = new Map<SkillId, number>();
  for (const d of day?.deeds ?? []) sum.set(d.skill, (sum.get(d.skill) ?? 0) + d.paid);
  return [...sum].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => id);
};
/** What the last day was worth, said once on the next morning. */
const useMorning = (): News | null => {
  const { state, today, journey } = useHorizon();
  if (state.recapSeen >= addDays(today, -1)) return null;
  const last = Object.keys(state.days).filter((d) => d < today && d > state.recapSeen).sort().at(-1);
  if (!last) return null;
  const [main] = byWeight(rewardBetween(journeyOf(state, addDays(state.recapSeen, 1)), journey).moments);
  const grew = grownOn(journey.days[last]);
  if (!main && !grew.length) return null;
  const [a, b] = grew.map((id) => say(skillOf(id).name));
  return { ...(main ? { art: main } : {}), label: last === addDays(today, -1) ? t('Yesterday') : dayName(last), title: main?.title ?? (b ? t('{a} and {b} grew the most', { a: a ?? '', b }) : t('{a} grew', { a: a ?? '' })), to: 'climb' };
};
/** Drops in from the top, stays for a moment and leaves by itself. A tap goes to the details. */
const Banner = ({ news, onDone }: { news: News; onDone: () => void }) => {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const wait = setTimeout(() => done.current(), 6000); return () => clearTimeout(wait); }, [news.label, news.title]);
  return (
    <div className="news" role="status">
      <button type="button" onClick={() => { onDone(); go(news.to); }}>
        {news.art && <svg aria-hidden="true" viewBox="60 0 200 192" preserveAspectRatio="xMidYMid slice"><MomentArt m={news.art} /></svg>}
        <span className="grow"><span className="sm">{news.label}</span><b>{news.title}</b></span>
      </button>
    </div>
  );
};

export const Rewards = () => {
  const { state } = useHorizon();
  const [party, setParty] = useState<Moment[]>([]);
  const seen = useRef(new Set<string>());
  const loud = useRef(state.settings.celebrations);
  loud.current = state.settings.celebrations;

  useEffect(() => onReward((reward) => {
    if (reward.gain <= 0 && !reward.moments.length) return;
    const fresh = reward.moments.filter((m) => !seen.current.has(m.id));
    for (const m of fresh) seen.current.add(m.id);
    if (fresh.length && loud.current) { setParty((p) => [...p, ...fresh]); buzz([30, 60, 90]); } else buzz(12);
  }), []);
  const morning = useMorning();
  const news = newsOf(party) ?? morning;
  if (!news) return null;
  const big = party.some((m) => m.kind === 'region');
  return <>{big && <Confetti />}<Banner news={news} onDone={() => { if (party.length) setParty([]); else closeRecap(); }} /></>;
};
