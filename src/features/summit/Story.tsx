import { say, t } from '@/i18n';
import { useRef, useState } from 'react';
import { answerRoll, chooseInStory, hurryStory } from '@/domain/actions';
import { CAST } from '@/domain/game/cast';
import { FIRST_HERO } from '@/domain/game/hero';
import { heightOf } from '@/domain/game/journey';
import { flameLog, flamesAt, heartsOn } from '@/domain/game/readiness';
import { skillOf } from '@/domain/game/skills';
import { ACTIVE_DAYS, carried, choiceOf, critical, diceFor, endingOf, eventOf, savable, storyView, totalOf, won, wordsOf, type Choice, type StoryEvent, type StoryPick } from '@/domain/game/story';
import { DEMO, run, useHorizon } from '@/state/store';
import { DieArt, StoryScene } from '@/ui/art/story';
import { Bar, Btn, Card, Popup } from '@/ui/kit';
import { metres } from '@/ui/Page';
import { Flames, Hearts } from './Pips';
import { HeroPopup } from './HeroPopup';

/** The event itself: picture, words and choices. */
const Event = ({ event, onChoose }: { event: StoryEvent; onChoose: (id: string) => void }) => {
  const { state, today, journey } = useHorizon();
  const { story } = state;
  const { hearts } = heartsOn(state, today);
  const sub = (c: Choice) => {
    if (!c.skill) return t('No roll, it brings you closer');
    const skill = skillOf(c.skill);
    return `${t('Vitality')} + ${say(skill.name)} (${say(skill.habit)}). ${t('Needs {n} or more', { n: c.need ?? 7 })}`;
  };
  return (
    <>
      <StoryScene of={event.art} look={story.hero?.look ?? FIRST_HERO.look} />
      {wordsOf(event, story).map((p) => <p key={p} className="told">{say(p)}</p>)}
      <div className="holding"><Hearts n={hearts} /><Flames n={flamesAt(flameLog(state, today), today)} /></div>
      <p className="sm muted">{t('White die: your hearts. Yellow die: the skill you built. If it works, that skill grows and you climb.')}</p>
      {event.choices.map((c) => (
        <button key={c.id} type="button" className="choice" onClick={() => onChoose(c.id)}>
          <span className="grow"><b>{say(c.label)}</b><span className="sm muted">{sub(c)}</span></span>{c.skill && (() => { const d = diceFor(story, c.skill, journey.skills, hearts); return <span className="row" style={{ gap: 2 }}><DieArt pale size={38} says={d.day} /><DieArt size={38} says={d.skill} /></span>; })()}
        </button>))}
    </>
  );
};
const Dice = ({ pick, rolling }: { pick: StoryPick; rolling: boolean }) => {
  const { roll } = pick;
  return roll ? <div className="turn t-night"><div className="row">{roll.day && <DieArt key={roll.first ?? 'day'} says={String(roll.day.face)} size={50} pale roll={rolling} />}<DieArt says={String(roll.face)} size={50} roll={rolling && roll.first === undefined} /><span className="grow"><b>{critical(roll) ? t('Critical! Two {n}s', { n: roll.face }) : t('You rolled {n}', { n: totalOf(roll) })}</b><span className="sm" style={{ display: 'block' }}>{won(pick) ? t('You needed {n}. It works!', { n: roll.need }) : t('You needed {n}', { n: roll.need })}</span></span></div></div> : null;
};
/** A roll that failed, while a flame can still change it. How it ends stays unsaid until they pick. */
const Saving = ({ pick, flames, rolling, onAgain }: { pick: StoryPick; flames: number; rolling: boolean; onAgain: () => void }) => {
  const { state } = useHorizon();
  return (
    <>
      <StoryScene of={eventOf(pick.event)?.art ?? 'refuge'} look={state.story.hero?.look ?? FIRST_HERO.look} />
      <Dice pick={pick} rolling={rolling} />
      <div className="holding"><Flames n={flames} /></div>
      <p className="told">{t('It failed. A flame rolls the white die again, and the new number stays.')}</p>
      <Btn kind="main" fill onClick={onAgain}>{t('Roll again, 1 flame')}</Btn>
      <Btn fill onClick={() => run(answerRoll(null))}>{t('Accept, lose 1 heart')}</Btn>
    </>
  );
};
/** How it went. Stays on the card until the next event is ready. The die only rolls right after the choice. */
const Outcome = ({ pick, rolling }: { pick: StoryPick; rolling: boolean }) => {
  const { state, journey } = useHorizon();
  const end = endingOf(pick);
  if (!end) return null;
  const waiting = carried(state.story) && state.story.picks.at(-1) === pick;
  const paid = journey.days[pick.on]?.deeds.find((d) => d.id === `event-${pick.event}`);
  const closer = CAST.filter((m) => end.bonds[m.id]);
  return (
    <>
      <StoryScene of={choiceOf(pick)?.art ?? eventOf(pick.event)?.art ?? 'refuge'} look={state.story.hero?.look ?? FIRST_HERO.look} />
      <Dice pick={pick} rolling={rolling} />
      <p className="told">{say(end.text)}</p>
      {paid && <p className="told"><b>{t('{skill} grew and you climbed {n} m.', { skill: say(skillOf(paid.skill).name), n: metres(heightOf(paid.paid)) })}</b></p>}
      {(end.turn || waiting) && <div className="turn t-yellow">{end.turn && <b>{say(end.turn)}</b>}{waiting && <p className="sm">{t('Your next skill die is one size bigger.')}</p>}</div>}
      {!won(pick) && <p className="told sm muted">{t('It cost 1 heart. It comes back in a week.')}</p>}
      {closer.length > 0 && <p className="told sm muted">{t('Closer to {names}', { names: closer.map((m) => say(m.name)).join(', ') })}</p>}
    </>
  );
};
const PastPopup = ({ onClose }: { onClose: () => void }) => {
  const { state } = useHorizon();
  return (
    <Popup title={t('The story so far')} label={t('The story so far')} onClose={onClose}>
      {state.story.picks.map((p) => { const end = endingOf(p); const e = eventOf(p.event); return end && e && (
        <Card key={p.event}><span className="sm muted">{say(e.title)} · {say(choiceOf(p)?.label ?? '')}</span><h2 style={{ fontSize: 22, margin: '4px 0 6px' }}>{say(end.title)}</h2><p>{say(end.text)}</p>{end.turn && <p style={{ marginTop: 6 }}><b>{say(end.turn)}</b></p>}</Card>); })}
    </Popup>
  );
};

/** The story, first thing on Summit, played right here: what is happening, or how the last part ended. */
export const StoryCard = () => {
  const { state, today, journey } = useHorizon();
  const { story } = state;
  const [making, setMaking] = useState(false);
  const [past, setPast] = useState(false);
  const [rolled, setRolled] = useState('');
  const card = useRef<HTMLElement>(null);
  const v = storyView(state, journey, today);
  const last = story.picks.at(-1);
  const flames = flamesAt(flameLog(state, today), today);
  const saving = savable(story, flames, today);
  /** The ending just played stays up until they ask for the next one, even when it is already waiting. */
  const ending = !!saving || (!!last && rolled === last.event);
  const now = ending ? null : v.ready;
  const shown = now ?? (last && eventOf(last.event));
  if (!shown) return null;
  const toTop = () => requestAnimationFrame(() => card.current?.scrollIntoView({ block: 'start' }));
  return (
    <section className="card story span" ref={card}>
      <h2>{say(now || saving || !last ? shown.title : endingOf(last)?.title ?? shown.title)}</h2>
      {now && !story.hero && <><StoryScene of={now.art} look={FIRST_HERO.look} /><p className="told">{say(now.teaser)}</p><Btn kind="main" fill onClick={() => setMaking(true)}>{t('Make your climber')}</Btn></>}
      {now && story.hero && <Event event={now} onChoose={(id) => { run(chooseInStory(now.id, id, [Math.random(), Math.random()])); setRolled(now.id); toTop(); }} />}
      {saving && <Saving pick={saving} flames={flames} rolling={rolled === saving.event} onAgain={() => { run(answerRoll(Math.random())); setRolled(saving.event); toTop(); }} />}
      {!now && !saving && last && <Outcome pick={last} rolling={rolled === last.event} />}
      {!now && !saving && <div className="next">
        {v.ready ? <Btn kind="main" fill onClick={() => { setRolled(''); toTop(); }}>{t('Next event')}</Btn> : v.coming ? <>
          <b>{v.active < ACTIVE_DAYS ? t('The story goes on after {n} active days.', { n: ACTIVE_DAYS }) : v.days === 1 ? t('The story goes on tomorrow.') : t('The story goes on in {n} days.', { n: v.days })}</b>
          <Bar deep value={v.active / ACTIVE_DAYS} style={{ margin: '10px 0 6px' }} /><span className="sm muted">{t('{n} of {m} active days', { n: v.active, m: ACTIVE_DAYS })}</span>
        </> : <><b>{t('The end')}</b><p className="sm muted">{t('A whole year of story. The maps and your skills go on.')}</p></>}
        {DEMO && v.coming && <Btn fill style={{ marginTop: 12 }} onClick={() => { run(hurryStory()); setRolled(''); toTop(); }}>{t('Next event')}</Btn>}
      </div>}
      {(now ? story.picks.length > 0 : story.picks.length > 1) && <Btn kind="soft" fill onClick={() => setPast(true)}>{t('The story so far')}</Btn>}
      {making && <HeroPopup first onDone={() => setMaking(false)} onClose={() => setMaking(false)} />}
      {past && <PastPopup onClose={() => setPast(false)} />}
    </section>
  );
};
