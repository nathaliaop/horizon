import { say, t } from '@/i18n';
import { useState, type ReactNode } from 'react';
import { setGym } from '@/domain/actions';
import { adjustable, VIDEOS, webLink, youtubeId, type HowTo } from '@/domain/catalog/howto';
import type { Exercise } from '@/domain/catalog/workouts';
import type { Id } from '@/domain/types';
import { inArtifact } from '@/ports/host';
import { run, useHorizon } from '@/state/store';
import { Key, MoveArt, MuscleArt } from '@/ui/art/moves';
import { Icon } from '@/ui/icons';
import { Btn, Card, Num } from '@/ui/kit';

interface Move { id: Id; name: string }
/** A ready video, or one of their choice. YouTube plays right here, anything else opens in its own tab. */
const Video = ({ ex }: { ex: Move }) => {
  const { state } = useHorizon();
  const own = state.gym[ex.id]?.video;
  const ready = VIDEOS[ex.id];
  const saved = own || (ready && `https://www.youtube.com/watch?v=${ready.id}`);
  const [editing, setEditing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState(false);
  const id = saved ? youtubeId(saved) : null;
  const save = () => {
    // Nothing pasted: back to the ready one.
    const link = text.trim() ? webLink(text) : '';
    if (link === null || (!link && !ready)) { setWrong(true); return; }
    run(setGym(ex.id, { video: link }));
    setEditing(false); setPlaying(false); setText('');
  };
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(t('how to do {x}', { x: say(ex.name) }))}`;
  return (
    <Card title={t('Video')} side={saved && !editing ? <button type="button" className="link" onClick={() => setEditing(true)}>{t('Change')}</button> : undefined}>
      {saved && !editing && !own && ready && <p className="sm muted" style={{ marginBottom: 10 }}>{t('By {x}, on YouTube', { x: ready.by })}</p>}
      {saved && !editing ? (
        id && playing ? <iframe className="video" title={say(ex.name)} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`} allow="autoplay; fullscreen; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" />
          : id && !inArtifact() ? <Btn kind="main" fill onClick={() => setPlaying(true)}><Icon name="play" size={18} weight={3} />{t('Watch the video')}</Btn>
            : <a className="btn main fill" href={saved} target="_blank" rel="noreferrer"><Icon name="play" size={18} weight={3} />{t('Watch the video')}</a>
      ) : <form className="stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="row"><input className="field grow" type="text" inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder={t('Paste a link')} aria-label={t('Link to a video')} aria-invalid={wrong} value={text} onChange={(e) => { setText(e.target.value); setWrong(false); }} /><Btn type="submit">{t('Save')}</Btn></div>
        {wrong && <p className="sm" role="alert">{t('That does not look like a link. Copy it from the video and paste it here.')}</p>}
        <a className="link sm" style={{ justifySelf: 'start', display: 'inline-flex', alignItems: 'center' }} href={search} target="_blank" rel="noreferrer">{t('Find one on YouTube')}</a>
      </form>}
    </Card>
  );
};
export const HowToTab = ({ ex, how, art }: { ex: Move; how: HowTo; art?: ReactNode }) => (
  <>
    <Card night>{art ?? <MoveArt id={ex.id} />}</Card>
    <Card className="feel"><MuscleArt how={how} /><div><h2>{t('Feel it in')}</h2>
      {how.main.map((m) => <span key={m} className="row"><Key main /><b>{say(m)}</b></span>)}
      {how.also.map((m) => <span key={m} className="row"><Key />{say(m)}</span>)}
    </div></Card>
    <Card>{how.cues.map((c, i) => <div key={c} className="line"><span className="step-n"><Num size={24}>{i + 1}</Num></span><span className="grow">{say(c)}</span></div>)}</Card>
    {how.setup.length > 0 && <Card title={t('Before you start')}>{how.setup.map((p) => <div key={p.name} className="line"><span className="grow"><b className="name">{say(p.name)}</b><span className="sub">{say(p.how)}</span></span></div>)}</Card>}
    <Card tone="yellow"><b>{say(how.fix[0])}</b><br />{say(how.fix[1])}</Card>
    <Video ex={ex} />
  </>
);
/** Only their own numbers. What each part should feel like is under How to. */
export const SetupTab = ({ ex, how }: { ex: Exercise; how: HowTo }) => {
  const { state } = useHorizon();
  const mine = state.gym[ex.id]?.setup ?? {};
  return <Card>{adjustable(how).map((p) => (
    <label key={p.name} className="line"><b className="name grow">{say(p.name)}</b>
      <input className="cell" maxLength={5} placeholder="–" aria-label={t('{x}, your setting', { x: say(p.name) })} value={mine[p.name] ?? ''} onChange={(e) => run(setGym(ex.id, { setup: { ...mine, [p.name]: e.target.value } }))} />
    </label>))}</Card>;
};
