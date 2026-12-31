import { Sunrise } from '@/ui/art/Sunrise';
import { say, t } from '@/i18n';
import { useEffect, useState, type ComponentType } from 'react';
import type { Route } from '@/domain/game/trail';
import { Body } from '@/features/body/Body';
import { BodyDesk } from '@/features/body/BodyDesk';
import { Blood } from '@/features/body/Blood';
import { Photos } from '@/features/body/Photos';
import { History } from '@/features/history/History';
import { Login } from '@/features/login/Login';
import { Nutrition } from '@/features/nutrition/Nutrition';
import { Rewards } from '@/features/rewards/Rewards';
import { Settings } from '@/features/settings/Settings';
import { About } from '@/features/summit/About';
import { Climb } from '@/features/summit/Climb';
import { Sheet } from '@/features/summit/Sheet';
import { Today } from '@/features/today/Today';
import { RestBar } from '@/features/train/RestBar';
import { Running } from '@/features/train/Running';
import { Stability } from '@/features/train/Stability';
import { Strength } from '@/features/train/Strength';
import { TrainDesk } from '@/features/train/TrainDesk';
import { useAccount } from '@/state/cloud';
import { useReminders } from '@/state/reminders';
import { noticeStory } from '@/domain/actions';
import { storyNews, storyView } from '@/domain/game/story';
import { go, useRoute } from '@/state/router';
import { run, useHorizon } from '@/state/store';
import { keepAsk } from '@/domain/keep';
import { usePhoneNews } from '@/state/watch';
import { useMode, usePhoneBar } from '@/state/theme';
import { Icon, type IconName } from '@/ui/icons';
import { IconBtn } from '@/ui/kit';
import { WholeSection } from '@/ui/Page';
import { useWide } from '@/state/wide';
import { MoreBelow } from '@/ui/MoreBelow';
import { Ridge } from '@/ui/art/Ridge';

/** Every screen, its paper colours, and the tab it belongs to. Add a screen here and nowhere else. */
const SCREENS: Record<Route, { view: ComponentType; section: string; tab?: string }> = {
  today: { view: Today, section: 'today', tab: 'Today' },
  history: { view: History, section: 'today' },
  nutrition: { view: Nutrition, section: 'nutrition', tab: 'Nutrition' },
  strength: { view: Strength, section: 'train', tab: 'Train' },
  stability: { view: Stability, section: 'train', tab: 'Train' },
  running: { view: Running, section: 'train', tab: 'Train' },
  body: { view: Body, section: 'body', tab: 'Body' },
  blood: { view: Blood, section: 'body', tab: 'Body' },
  photos: { view: Photos, section: 'body', tab: 'Body' },
  climb: { view: Climb, section: 'climb', tab: 'Summit' },
  sheet: { view: Sheet, section: 'sheet', tab: 'Summit' },
  about: { view: About, section: 'climb' },
  settings: { view: Settings, section: 'setup' },
  login: { view: Login, section: 'climb' },
};
const TABS: readonly { name: string; to: Route; icon: IconName }[] = [
  { name: 'Today', to: 'today', icon: 'sun' }, { name: 'Nutrition', to: 'nutrition', icon: 'bowl' }, { name: 'Train', to: 'strength', icon: 'bell' },
  { name: 'Body', to: 'body', icon: 'scale' }, { name: 'Summit', to: 'climb', icon: 'peak' },
];

const SummitDesk = () => <WholeSection title={say('Summit')} as="rows"><Climb /><Sheet /></WholeSection>;
/** On a computer these sections need no tabs: each has one page of its own for all its screens. */
const DESKS: Record<string, ComponentType> = { Train: TrainDesk, Body: BodyDesk, Summit: SummitDesk };

/** Anyone gets the whole app. The login stands before it only while someone is coming in, or was turned away. */
export function App() {
  const account = useAccount();
  const [mode] = useMode();
  const open = account.at === 'in' || (account.at === 'out' && !account.why);
  usePhoneBar(mode, open ? '' : 'climb');
  if (open) return <Inside />;
  return (
    <div data-mode={mode}><div className="app" data-section="climb"><div className="page">
      <header className="topbar"><span className="brand"><Sunrise size={28} />horizon</span></header>
      <Login door />
    </div></div></div>
  );
}
function Inside() {
  const route = useRoute();
  // A second tap on the little i, or on the clock, goes back to where it was opened.
  const aside = route === 'about' || route === 'history';
  const [from, setFrom] = useState(aside ? 'today' : route);
  if (!aside && route !== from) setFrom(route);
  const { state, journey, today } = useHorizon();
  const [mode, flip] = useMode();
  useReminders();
  const update = usePhoneNews().length > 0;
  const { view: View, section, tab } = SCREENS[route];
  const wide = useWide();
  const Desk = wide && tab ? DESKS[tab] : undefined;
  usePhoneBar(mode, section);
  const story = storyView(state, journey, today);
  const fresh = storyNews(state, story);
  const asks = keepAsk(state, today) !== null;
  const news = fresh && tab !== 'Summit';
  const opened = state.story.picks.length + story.waiting;
  useEffect(() => { if (fresh && tab === 'Summit') run(noticeStory(opened)); }, [fresh, tab, opened]);
  return (
    <div data-mode={mode} data-altitude={journey.altitude}>
      <div className="app" data-section={section}>
        {wide && <Ridge />}
        <div className="page">
          <header className="topbar">
            <button type="button" className="brand" onClick={() => go('today')}><Sunrise size={28} />horizon</button>
            <nav className="nav" aria-label={t('Main')}><div>
              {TABS.map((item) => <button key={item.name} type="button" aria-current={item.name === tab ? 'page' : undefined} aria-description={news && item.to === 'climb' ? t('A story event is waiting') : asks && item.to === 'body' ? t('Your weight has a question for you') : undefined} onClick={() => go(item.to)}><span><Icon name={item.icon} size={24} />{news && item.to === 'climb' && <svg className="planted" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path className="pole" d="M9.5 6.5V-4" /><path className="flag" d="M9.5-4.5l9.5 3.6-9.5 3.6z" /></svg>}{asks && item.to === 'body' && <i className="dot" />}</span>{say(item.name)}</button>)}
            </div></nav>
            <div className="tools">
              <IconBtn icon="past" label={t('History')} here={route === 'history'} onClick={() => go(route === 'history' ? from : 'history')} />
              <IconBtn icon="info" label={t('How it works')} here={route === 'about'} onClick={() => go(route === 'about' ? from : 'about')} />
              <IconBtn icon={mode === 'dark' ? 'day' : 'moon'} label={mode === 'dark' ? t('Switch to light') : t('Switch to dark')} onClick={flip} />
              <IconBtn icon="gear" label={t('Settings')} here={route === 'settings'} dot={update ? t('An update is out') : undefined} onClick={() => go('settings')} />
            </div>
          </header>
          {Desk ? <Desk key={tab} /> : <View key={route} />}
        </div>
        {wide && <MoreBelow />}
        <RestBar />
        <Rewards />
      </div>
    </div>
  );
}
