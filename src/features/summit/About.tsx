import { loose, say, t } from '@/i18n';
import { getMine } from '@/domain/mine';
import { useHorizon } from '@/state/store';
import { Icon, type IconName } from '@/ui/icons';
import { Card } from '@/ui/kit';
import { Page } from '@/ui/Page';

const Part = ({ icon, name, children }: { icon: IconName; name: string; children: string }) => (
  <li><Icon name={icon} size={24} weight={2} /><b>{name}</b><span className="sub">{children}</span></li>
);
/** The owner's own reasons, for the days when only eating less looks easier. They come from the server, so guests never get them. */
const Why = () => {
  const goal = loose(useHorizon().state.profile.goalKg);
  const { why } = getMine();
  if (!why) return null;
  const read = (text: string) => say(text).replaceAll('{n}', goal);
  return (
    <Card title={read(why.title)}>
      <p style={{ marginBottom: 14 }}>{read(why.lead)}</p>
      <ul className="parts one">{why.parts.map((p) => <Part key={p.name} icon={p.icon as IconName} name={read(p.name)}>{read(p.text)}</Part>)}</ul>
      <div className="tip" style={{ marginTop: 16 }}><p><b>{read(why.tip.name)}</b>{read(why.tip.text)}</p></div>
    </Card>
  );
};
/** How the pieces of the game fit together: to be read, with nothing to tap. */
export const About = () => (
  <Page title={t('How it works')} flow="one">
    <Card>
      <ul className="parts">
        <Part icon="drop" name={t('What you do')}>{t('Each habit builds one skill.')}</Part>
        <Part icon="spark" name={t('Skills')}>{t('Their die grows from d4 to d12.')}</Part>
        <Part icon="peak" name={t('Altitude')}>{t('3 m for each skill point.')}</Part>
        <Part icon="mark" name={t('Map goals')}>{t('Each one is a whole step for a skill.')}</Part>
        <Part icon="talk" name={t('Events')}>{t('Five active days open one. The dice decide.')}</Part>
        <Part icon="pill" name={t('Elixirs')}>{t('Each med taken is a skill point.')}</Part>
        <Part icon="heart" name={t('Vitality')}>{t('A heart for each day at your step goal, of the last 7.')}</Part>
        <Part icon="bolt" name={t('Determination')}>{t('A flame for a week as good as the last, or for getting back up.')}</Part>
      </ul>
    </Card>
    <Why />
  </Page>
);
