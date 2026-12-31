import { say, t } from '@/i18n';
import { useState } from 'react';
import { skillOf } from '@/domain/game/skills';
import { bondsOf, MAX_BOND } from '@/domain/game/story';
import { useHorizon } from '@/state/store';
import { Portrait } from '@/ui/art/climbers';
import { Btn, Card } from '@/ui/kit';
import { HeroPopup } from './HeroPopup';

/** You and whoever you have met. Nobody appears before the story brings them in. */
export const Companions = () => {
  const { state } = useHorizon();
  const [making, setMaking] = useState(false);
  const { hero } = state.story;
  if (!hero) return null;
  return (
    <Card title={t('On the rope')}>
      <div className="line"><Portrait look={hero.look} size={52} /><span className="grow"><span className="name">{t('You')}</span><span className="sub">{t('Good at {skill}', { skill: say(skillOf(hero.good).name) })} · {say(hero.keepsake)}</span></span><Btn kind="soft" onClick={() => setMaking(true)}>{t('Change look')}</Btn></div>
      {bondsOf(state.story).map(({ mate, marks }) => (
        <div key={mate.id} className="line"><Portrait look={mate.look} size={52} /><span className="grow"><span className="name">{say(mate.name)}</span><span className="sub">{say(mate.role)}</span></span>
          <span className="marks" role="img" aria-label={t('Closeness {n} of {m}', { n: marks, m: MAX_BOND })}>{Array.from({ length: MAX_BOND }, (_, i) => <i key={i} className={i < marks ? 'on' : undefined} />)}</span></div>))}
      {making && <HeroPopup first={false} onDone={() => setMaking(false)} onClose={() => setMaking(false)} />}
    </Card>
  );
};
