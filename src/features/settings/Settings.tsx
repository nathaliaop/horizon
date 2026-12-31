import { num, say, t, type LangChoice } from '@/i18n';
import { useRef, useState } from 'react';
import * as act from '@/domain/actions';
import { clockFrom, clockOf, duration, minutesOf, monthDay, monthDayLong, stopwatch, toKey } from '@/domain/dates';
import { waterPace } from '@/domain/alarms';
import { byTime, daysOf } from '@/domain/day';
import { readSave } from '@/domain/save';
import { STEPS_RISE, STEPS_TOP } from '@/domain/steps';
import type { Med } from '@/domain/types';
import { CLOUD, OWNED } from '@/ports/space';
import { saveBackup } from '@/ports/backup';
import { askNotify, notify, notifyState } from '@/ports/notify';
import { lookAhead, testAhead, useAhead } from '@/state/ahead';
import { go } from '@/state/router';
import { DEMO, loadSample, replaceState, backupText, restoreBackup, run, skipToTomorrow, startFresh, useHorizon } from '@/state/store';
import { STORE, usePhoneNews } from '@/state/watch';
import { Icon } from '@/ui/icons';
import { DateField } from '@/ui/DateField';
import { Btn, Card, Line, Seg, Switch } from '@/ui/kit';
import { WatchLinkCard } from './WatchLinkCard';
import { AccountCard } from './AccountCard';
import { CopiesPopup } from './CopiesPopup';
import { MedPopup } from './MedPopup';
import { Menu } from '@/ui/Menu';
import { Page, Section } from '@/ui/Page';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const Entry = ({ label, value, unit, onSet }: { label: string; value: number | undefined; unit: string; onSet: (n: number) => void }) => {
  const [text, setText] = useState(value === undefined ? '' : String(value));
  return <label className="line"><span className="grow name">{label}</span><input className="cell" style={{ width: 76 }} inputMode="decimal" aria-label={label} value={text} onChange={(e) => { const v = e.target.value.replace(',', '.').replace(/[^\d.]/g, '').slice(0, 5); setText(v); if (Number(v) > 0) onSet(Number(v)); }} /><span style={{ width: 32 }}>{unit}</span></label>;
};

/** A number with a small minus and plus beside it. */
const Dial = ({ name, sub, value, onStep }: { name: string; sub?: string | undefined; value: string; onStep: (way: 1 | -1) => void }) => (
  <Line name={name} sub={sub}><span className="dial"><button type="button" aria-label={t('Less {x}', { x: name.toLowerCase() })} onClick={() => onStep(-1)}>−</button><b>{value}</b><button type="button" aria-label={t('More {x}', { x: name.toLowerCase() })} onClick={() => onStep(1)}>+</button></span></Line>
);

/** Tells one published demo from the next. */
const BUILT = new Date(__BUILT__);

export const Settings = () => {
  const { state, today, saved } = useHorizon();
  const { targets: goals, settings: s, profile } = state;
  const [editing, setEditing] = useState<Med | 'new' | null>(null);
  const ahead = useAhead();
  const news = usePhoneNews();
  const [push, setPush] = useState(notifyState);
  const [said, setSaid] = useState('');
  const [tested, setTested] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const [copies, setCopies] = useState(false);
  const set = act.setTargets;
  const pace = waterPace(goals.waterMl);
  const turnOn = async () => { const p = await askNotify(); setPush(p); if (p === 'blocked') { setTested(t('Open the phone settings, then Apps, horizon, Notifications, and allow them')); return; } setTested(''); run(act.setSettings({ reminders: push === 'ask' ? p === 'on' : !s.reminders })); if (OWNED) await lookAhead(); };
  const test = async () => {
    if (!OWNED) { await notify('horizon', t('Reminders work on this device')); return; }
    setTested(t('Sending'));
    const TOLD = {
      sent: t('Sent by the server. It should show up within seconds'), stuck: t('Sent, but the clock in Supabase is not calling the server, so reminders do not leave on time'),
      unknown: t('The server does not know this phone. Turn notifications off and on in the phone settings, then test again'), refused: t('The server tried, and the notification service refused it'), offline: t('The server did not answer. Try again in a moment'),
    };
    setTested(TOLD[await testAhead('horizon', t('This is how a reminder arrives'))]);
  };
  const restore = async (f: File | undefined) => {
    if (!f) return;
    try { const file: unknown = JSON.parse(await f.text()); const got = readSave(file, today); if (got) { await restoreBackup(got, file); setSaid(t('Backup restored')); } else setSaid(t('That file is not a horizon backup')); } catch { setSaid(t('That file could not be read')); }
  };
  return (
    <Page title={t('Settings')} flow="two">
      {news.length > 0 && <Card className="rows"><Line name={t('Update the horizon app')} sub={news.map((x) => say(x)).join('. ')}><Btn onClick={() => { location.href = STORE; }}>Google Play</Btn></Line></Card>}
      {OWNED && <><Section>{t('Account')}</Section><AccountCard /></>}
      {CLOUD && !OWNED && <><Section>{t('Account')}</Section><Card className="rows"><Line name={t('Using without an account')} sub={t('Everything stays only on this device')}><Btn onClick={() => go('login')}>{t('Sign in')}</Btn></Line></Card></>}
      <Section>{t('Language')}</Section>
      <Card className="rows">
        <Line name={t('App language')}><Seg small className="mini" label={t('Language')} options={[{ value: 'auto', label: t('Auto') }, { value: 'pt', label: 'BR' }, { value: 'en', label: 'EN' }] as { value: LangChoice; label: string }[]} value={s.language} onPick={(language) => run(act.setSettings({ language }))} /></Line>
      </Card>
      {OWNED && <><Section>{t('Watch')}</Section><WatchLinkCard /></>}
      <Section>{t('Your data')}</Section>
      <Card className="rows">
        <Line name={saved ? t('Saved on this device') : t('Not saved')} sub={saved ? (OWNED ? t('Also works offline. The full history stays only here.') : t('Works offline. Only meals, reports and barcodes you ask to look up are sent out.')) : t('This browser refuses to store data. Export before you close.')} />
        <div className="cols2" style={{ margin: '6px 0 10px' }}><Btn onClick={() => void backupText().then((text) => saveBackup(`horizon-${today}.json`, text)).then((ok) => setSaid(ok ? t('Backup from {date}', { date: monthDayLong(today) }) : t('Nothing was saved')))}>{t('Export')}</Btn><Btn onClick={() => (OWNED ? setCopies(true) : file.current?.click())}>{t('Restore')}</Btn></div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
        {said && <p role="status" className="sm">{said}</p>}
      </Card>
      <Section>{t('Daily targets')}</Section>
      <Card className="rows">
        <Dial name={t('Water')} value={`${num(goals.waterMl)} ml`} onStep={(way) => { run(act.setWaterByWeight(false)); run(set({ waterMl: clamp(goals.waterMl + way * 250, 1000, 5000) })); }} />
        <Line name={t('Water follows my weight')} sub={t('30 ml per kilo, at each weigh-in')}><Switch label={t('Water follows my weight')} on={s.waterByWeight} onToggle={() => run(act.setWaterByWeight(!s.waterByWeight))} /></Line>
        <Dial name={t('Sleep')} value={duration(goals.sleepMin)} onStep={(way) => run(set({ sleepMin: clamp(goals.sleepMin + way * 15, 300, 600) }))} />
        <Dial name={t('Steps')} sub={t('Average of the week')} value={num(goals.steps)} onStep={(way) => run(set({ steps: clamp(goals.steps + way * 500, 2000, 20000) }))} />
        <Line name={t('Steps go up by themselves')} sub={t('{n} more after two weeks at the goal, until {m}', { n: num(STEPS_RISE), m: num(STEPS_TOP) })}><Switch label={t('Steps go up by themselves')} on={s.stepsRise} onToggle={() => run(act.setSettings({ stepsRise: !s.stepsRise }))} /></Line>
        <Dial name={t('Last caffeine')} value={goals.caffeineCutoff} onStep={(way) => run(set({ caffeineCutoff: clockFrom(clamp(minutesOf(goals.caffeineCutoff) + way * 30, 480, 1200)) }))} />
        <Entry label={t('Calories')} unit="kcal" value={goals.kcal} onSet={(kcal) => { if (kcal >= 1000) run(set({ kcal })); }} />
        <Entry label={t('Protein')} unit="g" value={goals.protein} onSet={(protein) => run(set({ protein }))} />
        <Entry label={t('Carbs')} unit="g" value={goals.carbs} onSet={(carbs) => run(set({ carbs }))} />
        <Entry label={t('Fat')} unit="g" value={goals.fat} onSet={(fat) => run(set({ fat }))} />
        <Entry label={t('Added sugar, at most')} unit="g" value={goals.sugar} onSet={(sugar) => run(set({ sugar }))} />
      </Card>
      <Section>{t('Body')}</Section>
      <Card className="rows">
        <Entry label={t('Goal weight')} unit="kg" value={profile.goalKg || undefined} onSet={(goalKg) => run(act.setProfile({ goalKg }))} />
        <Entry label={t('Pace, a month')} unit="kg" value={profile.paceKg} onSet={(paceKg) => { if (paceKg <= 4) run(act.setProfile({ paceKg })); }} />
        <Entry label={t('Height')} unit="cm" value={profile.heightCm || undefined} onSet={(heightCm) => { if (heightCm >= 100) run(act.setProfile({ heightCm })); }} />
        <div className="line"><DateField label={t('Birthdate')} value={profile.birth} today={today} max={today} min="1920-01-01" onPick={(birth) => run(act.setProfile({ birth }))} /></div>
      </Card>
      <Section>{t('Training')}</Section>
      <Card className="rows">
        <Line name={t('Rest between sets')} sub={state.restSec ? undefined : t('1:30 on Mon and Thu, 3:00 on Tue and Fri')}><Menu label={t('Rest between sets')} options={([0, 60, 90, 180] as const).map((v) => ({ value: v, label: v ? stopwatch(v) : t('As planned') }))} value={state.restSec} onPick={(v) => run(act.setRest(v))} /></Line>
        <Line name={t('Start rest after each set')}><Switch label={t('Start rest after each set')} on={state.autoRest} onToggle={() => run(act.toggleAutoRest)} /></Line>
      </Card>
      <Section id="reminders">{t('Reminders')}</Section>
      <Card className="rows">
        <Line name={t('Notifications')} sub={push === 'on' ? (s.reminders && ahead?.rings ? t('Also with horizon closed') : t('While horizon is open')) : push === 'blocked' ? t('Blocked. Allow them in the phone settings') : push === 'unavailable' ? t('Not available in this preview') : t('Asks your phone for permission')}><Switch label={t('Notifications')} on={s.reminders && push !== 'ask' && push !== 'blocked'} onToggle={() => void turnOn()} /></Line>
        <Line name={t('Hydration nudge')} sub={t('If you are behind: {a} ml by {b}, {c} by {d}, all by {e}', { a: num(pace[1]!.ml), b: pace[1]!.at, c: num(pace[3]!.ml), d: pace[3]!.at, e: pace[5]!.at })}><Switch label={t('Hydration nudge')} on={s.hydrationNudge} onToggle={() => run(act.setSettings({ hydrationNudge: !s.hydrationNudge }))} /></Line>
        {byTime(state.meds).map((m) => <div key={m.id} className="line"><button type="button" className="med grow" aria-label={t('Change {x}', { x: say(m.name) })} onClick={() => setEditing(m)}><span><span className="name">{say(m.name)}<Icon name="right" size={15} weight={3} /></span><span className="sub">{m.time}, {daysOf(m, 'inline')}</span></span></button><Switch label={say(m.name)} on={m.remind} onToggle={() => run(act.toggleMedOn(m.id))} /></div>)}
        <div className="row" style={{ margin: '6px 0 10px' }}><Btn kind="soft" fill onClick={() => setEditing('new')}>{t('+ Add med')}</Btn>{push === 'on' && <Btn kind="soft" fill onClick={() => void test()}>{t('Test')}</Btn>}</div>
        {tested && <p role="status" className="sm" style={{ marginBottom: 10 }}>{tested}</p>}
      </Card>
      <Section>{t('App')}</Section>
      <Card className="rows">
        <Line name={t('Follow the device theme')}><Switch label={t('Follow the device theme')} on={s.theme === 'auto'} onToggle={() => run(act.setSettings({ theme: s.theme === 'auto' ? 'light' : 'auto' }))} /></Line>
        <Line name={t('Celebrations')}><Switch label={t('Celebrations')} on={s.celebrations} onToggle={() => run(act.setSettings({ celebrations: !s.celebrations }))} /></Line>
      </Card>
      {DEMO && <><Section>{t('Try the climb')}</Section><Card tone="orange" className="span">
        <p>{t(state.sample ? 'A demo with invented days.' : 'A demo, with your own days.')}</p>
        <div className="stack" style={{ marginTop: 12 }}><Btn big onClick={() => { replaceState(act.clearToday(state, { today, now: Date.now() })); go('today'); }}>{t('Start today over')}</Btn><Btn big onClick={() => { skipToTomorrow(); go('today'); }}>{t('Skip to tomorrow')}</Btn><div className="cols2"><Btn onClick={() => { startFresh(); go('today'); }}>{t('Start empty')}</Btn><Btn onClick={() => { loadSample(); go('today'); }}>{t('Load sample')}</Btn></div></div>
        <p className="sm" style={{ marginTop: 12 }}>{t('Updated {x}', { x: `${monthDay(toKey(BUILT))}, ${clockOf(BUILT)}` })}</p>
      </Card></>}
      {copies && <CopiesPopup onFile={() => { setCopies(false); file.current?.click(); }} onClose={() => setCopies(false)} />}
      {editing && <MedPopup med={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </Page>
  );
};
