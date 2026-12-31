import { say, t } from '@/i18n';
import { useState } from 'react';
import { setHero } from '@/domain/actions';
import { FIRST_HERO, HAIRS, JACKETS, KEEPSAKES, SKINS, STYLES, type Hero, type Look } from '@/domain/game/hero';
import { dieOf, SKILLS } from '@/domain/game/skills';
import { run, useHorizon } from '@/state/store';
import { HAIR, JACKET, Portrait, SKIN } from '@/ui/art/climbers';
import { Btn, Card, Popup, Seg } from '@/ui/kit';

/** One row of colours. */
function Swatches<T extends string>({ title, names, colours, value, onPick }: { title: string; names: readonly T[]; colours: Record<T, string>; value: T; onPick: (v: T) => void }) {
  return (
    <div className="between swatches" role="group" aria-label={title}><b>{title}</b><span className="row">{names.map((n) => (
      <button key={n} type="button" aria-label={`${title}, ${say(n, 'look').toLowerCase()}`} aria-pressed={n === value} onClick={() => onPick(n)}><i style={{ background: colours[n] }} /></button>))}</span></div>
  );
}
/** Who climbs. The keepsake and the one thing they are good at are picked once, when the story starts. */
export const HeroPopup = ({ onDone, onClose, first }: { onDone: () => void; onClose: () => void; first: boolean }) => {
  const { state, journey } = useHorizon();
  const [hero, setDraft] = useState<Hero>(state.story.hero ?? FIRST_HERO);
  const look = (part: Partial<Look>) => setDraft((h) => ({ ...h, look: { ...h.look, ...part } }));
  return (
    <Popup title={t('Your climber')} label={t('Your climber')} onClose={onClose}>
      <div style={{ display: 'grid', justifyItems: 'center' }}><Portrait look={hero.look} size={132} /></div>
      <Card>
        <Swatches title={t('Skin')} names={SKINS} colours={SKIN} value={hero.look.skin} onPick={(skin) => look({ skin })} />
        <Swatches title={t('Hair')} names={HAIRS} colours={HAIR} value={hero.look.hair} onPick={(hair) => look({ hair })} />
        <Swatches title={t('Jacket')} names={JACKETS} colours={JACKET} value={hero.look.jacket} onPick={(jacket) => look({ jacket })} />
        <Seg small label={t('Hairstyle')} value={hero.look.style} onPick={(style) => look({ style })} options={STYLES.map((value) => ({ value, label: say(value, 'look') }))} />
      </Card>
      {first && <>
      <Card title={t('In your pocket')}>
        <div className="chips" role="group" aria-label={t('In your pocket')}>{KEEPSAKES.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === hero.keepsake} onClick={() => setDraft({ ...hero, keepsake: k })}>{say(k)}</button>)}</div>
        <p className="sm muted" style={{ marginTop: 8 }}>{t('You pick this once. The story will remember it.')}</p>
      </Card>
      <Card title={t('Good at')}>
        <div className="skills" role="group" aria-label={t('Good at')}>{SKILLS.map((s) => <button key={s.id} type="button" className="chip" aria-pressed={s.id === hero.good} onClick={() => setDraft({ ...hero, good: s.id })}>{say(s.name)}<span className="sm">{dieOf(journey.skills[s.id])}</span></button>)}</div>
        <p className="sm muted" style={{ marginTop: 8 }}>{t('One die bigger. You pick this once.')}</p>
      </Card>
      </>}
      <div className="foot-bar"><Btn kind="main" big onClick={() => { run(setHero(hero)); onDone(); }}>{first ? t('Start the story') : t('Save')}</Btn></div>
    </Popup>
  );
};
