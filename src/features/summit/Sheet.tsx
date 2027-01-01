import { say, t } from '@/i18n';
import { useState } from 'react';
import { FLAMES_BUFF, flameLog, flamesAt, HEARTS_BUFF, heartsOn, MAX_FLAMES, MAX_HEARTS } from '@/domain/game/readiness';
import { dieFor } from '@/domain/game/story';
import { dieOf, MAX_STEPS, reach, SKILLS, stepCost, stepInDie, STEPS_PER_DIE, DICE, rankOf, skillOf, type Pillar } from '@/domain/game/skills';
import type { SkillId } from '@/domain/types';
import { toggleMed } from '@/domain/actions';
import { run, useHorizon } from '@/state/store';
import type { Tone } from '@/ui/art/scenes';
import { Cut, Flame, Ground, Heart, Stars } from '@/ui/art/shapes';
import { Icon, iconPath, SKILL_ICON } from '@/ui/icons';
import { Bar, Card, Fact, Num, Tile } from '@/ui/kit';
import { Page, Section, SummitTabs } from '@/ui/Page';
import { ReadinessPopup, type Side } from './SummitPopups';
import { Flames, Hearts } from './Pips';
import { Companions } from './Companions';

const PILLARS: readonly [Pillar, Tone][] = [['Body', 'coral'], ['Mind', 'lilac'], ['Emotion', 'yellow']];
const BREW = ['#E5558A', '#6B4FC0', '#F0893A', '#2C8049', '#2A72A8'];
const ring = (r: number, size: (i: number) => number): [number, number][] => SKILLS.map((_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 4; const k = size(i) * r; return [163 + Math.cos(a) * k, 150 + Math.sin(a) * k]; });
const poly = (p: readonly [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

const Bottle = ({ full, colour }: { full: boolean; colour: string }) => (
  <svg aria-hidden="true" width="30" height="38" viewBox="0 0 30 38" style={{ flex: 'none', overflow: 'visible' }}><Cut><path d="M11 6H19V14C26 17 29 22 29 28C29 35 24 38 15 38S1 35 1 28C1 22 4 17 11 14Z" fill="#fff" /></Cut>{full && <path d="M3 25L27 22C29 32 24 36 15 36S2 34 3 25Z" fill={colour} />}<rect x="9" y="1" width="12" height="7" rx="2" fill={full ? 'var(--ink)' : 'var(--mid)'} /></svg>
);

export const Sheet = () => {
  const { state, day, today, journey } = useHorizon();
  const [picked, setPicked] = useState<SkillId>(() => SKILLS.reduce((a, b) => (reach(journey.skills[b.id]) > reach(journey.skills[a.id]) ? b : a)).id);
  const [side, setSide] = useState<Side | null>(null);
  /** The tiles further down open their skill up in the star. */
  const show = (id: SkillId) => { setPicked(id); document.getElementById('star')?.scrollIntoView({ behavior: 'smooth' }); };
  const { hearts } = heartsOn(state, today);
  const flames = flamesAt(flameLog(state, today), today);
  const skill = skillOf(picked);
  const p = journey.skills[picked];
  const full = p.steps >= MAX_STEPS;
  return (
    <Page tabs={<SummitTabs at="sheet" />} title={t('Sheet')}>
      <div className="mosaic">
        <Tile tone="coral" onClick={() => setSide('vitality')} art={<Heart x={122} y={132} s={0.8} fill="#D9405E" />}><Fact label={t('Vitality')} value={hearts} unit={`/ ${MAX_HEARTS}`} size={38} /><Hearts n={hearts} /><span className="sm" style={{ marginTop: 6, width: '50%' }}>{t('{die} in the events', { die: dieFor(hearts) })}</span></Tile>
        <Tile tone="night" onClick={() => setSide('determination')} art={<><Stars at={[[156, 60]]} /><Flame x={130} y={134} s={0.72} /><Ground d="M-5 158L178 152V180H-5Z" fill="#293566" /></>}><Fact label={t('Determination')} value={flames} unit={`/ ${MAX_FLAMES}`} size={38} /><Flames n={flames} /><span className="sm" style={{ marginTop: 6, width: '58%' }}>{t('Rolls a die again')}</span></Tile>
      </div>
      <Companions />
      <section className="card" id="star">
        <svg viewBox="0 -6 326 314" role="img" aria-label={t('Eight-point star of your skills')} style={{ width: '100%' }}>
          {[1, 0.8, 0.6, 0.4, 0.2].map((k, i) => <path key={k} d={poly(ring(108, () => k))} fill={i % 2 ? 'var(--sheet)' : 'var(--pale)'} opacity={i % 2 ? 0.55 : 1} />)}
          <Cut><path d={poly(ring(108, (i) => reach(journey.skills[SKILLS[i]!.id])))} fill="var(--sun)" stroke="var(--sun)" strokeWidth="6" strokeLinejoin="round" /></Cut>
          {ring(132, () => 1).map(([x, y], i) => { const s = SKILLS[i]!; return <g key={s.id} onClick={() => setPicked(s.id)} style={{ cursor: 'pointer' }}><circle cx={x} cy={y} r="22" fill={s.id === picked ? 'var(--accent)' : 'transparent'} /><path transform={`translate(${x - 12} ${y - 12})`} d={iconPath(SKILL_ICON[s.id])} fill="none" stroke={s.id === picked ? 'var(--on)' : 'var(--ink)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></g>; })}
        </svg>
        <div className="between"><h2 style={{ fontSize: 28 }}>{say(skill.name)}</h2><Num size={32}>{dieOf(p)}</Num></div>
        <p>{full ? t('{habit}, at its peak', { habit: say(skill.habit) }) : t('{habit}, {n} of {m} steps to {die}', { habit: say(skill.habit), n: stepInDie(p), m: STEPS_PER_DIE, die: DICE[rankOf(p) + 1] ?? '' })}</p>
        <Bar deep value={full ? 1 : (stepInDie(p) + p.points / stepCost(p)) / STEPS_PER_DIE} style={{ margin: '10px 0' }} />
        <ol className="ladder" aria-hidden="true">{DICE.map((d) => <li key={d} className={d === dieOf(p) ? 'at' : undefined}>{d}</li>)}</ol>
        <div className="skill-notes">
          <b>{t('Grows with')}</b>
          <ul>{skill.feeds.map((x) => <li key={x}>{say(x)}</li>)}</ul>
        </div>
      </section>
      {PILLARS.map(([pillar, tone]) => <div key={pillar} className="stack"><Section>{say(pillar)}</Section>
        <div className="mosaic" style={{ gridAutoRows: 124 }}>{SKILLS.filter((s) => s.pillar === pillar).map((s) => (
          <button key={s.id} type="button" className={`tile t-${tone}`} style={{ padding: '12px 14px' }} onClick={() => show(s.id)}>
            <span className="between" style={{ alignItems: 'center' }}><Icon name={SKILL_ICON[s.id]} size={28} weight={2} /><Num size={28}>{dieOf(journey.skills[s.id])}</Num></span><b style={{ display: 'block', marginTop: 8 }}>{say(s.name)}</b><span className="sm">{say(s.habit)}</span>
            <span className="steps" role="img" aria-label={t('{n} of {m} steps', { n: stepInDie(journey.skills[s.id]), m: STEPS_PER_DIE })}>{Array.from({ length: STEPS_PER_DIE }, (_, i) => <i key={i} className={i < stepInDie(journey.skills[s.id]) ? 'on' : undefined} />)}</span>
          </button>))}</div></div>)}
      <Section>{t('Buffs')}</Section>
      <div className="mosaic span" style={{ gridAutoRows: 150 }}>
        {([['Strong Body', 'Vitality', hearts, HEARTS_BUFF, 'coral', <Heart key="a" x={138} y={112} s={0.56} fill="#D9405E" />], ['Clear Mind', 'Determination', flames, FLAMES_BUFF, 'yellow', <Flame key="a" x={132} y={108} s={0.62} />]] as const).map(([name, from, points, needs, tone, art]) => {
          const on = points >= needs;
          return <Tile key={name} tone={tone} asleep={!on} box="0 0 173 150" art={art}><b>{t(name)}</b><span className="sm">{t(from)} {points}</span><b style={{ marginTop: 'auto', width: '62%' }}>{on ? t(name === 'Strong Body' ? '+10% on training' : '+10% on the rest') : t(name === 'Strong Body' ? 'Needs {n} hearts' : 'Needs {n} flames', { n: needs })}</b></Tile>;
        })}
      </div>
      <Card title={t('Elixirs')} className="span">
        {state.meds.map((m, i) => { const on = day.meds.includes(m.id); return <button key={m.id} type="button" className="line" aria-pressed={on} onClick={() => run(toggleMed(m.id))}><Bottle full={on} colour={BREW[i % BREW.length]!} /><span className="grow"><span className="name">{say(m.elixir)}</span><span className="sub">{say(m.name)}</span></span><span className="sm muted">{say(skillOf(m.skill).name)}</span></button>; })}
      </Card>
      {side && <ReadinessPopup side={side} onClose={() => setSide(null)} />}
    </Page>
  );
};
