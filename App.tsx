import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Storage } from 'expo-sqlite/kv-store';
import { LangContext, setAppLanguage, translate } from './src/i18n';
import { Screen } from './src/theme';
import Welcome from './src/screens/Welcome';
import Greet from './src/screens/Greet';
import Home from './src/screens/Home';
import Finder from './src/screens/Finder';
import Samagri from './src/screens/Samagri';
import PanditIntro from './src/screens/PanditIntro';
import Today from './src/screens/Today';
import AllPujas from './src/screens/AllPujas';
import MyPujas, { type DonePuja, type Ongoing } from './src/screens/MyPujas';
import Profile from './src/screens/Profile';
import Bhavishya, { type Birth } from './src/screens/Bhavishya';
import AskPandit, { type ChatContext, type ChatMsg } from './src/screens/AskPandit';
import { birthStars, panchangFor } from './src/panchang';
import { readingFor } from './src/jyotish';
import { specialsFor } from './src/todaySpecial';
import type { Tab } from './src/components/BottomNav';
import { PUJA_INTRO } from './src/pujaIntro';
import { DEFAULT_GOTRA, PUJA_NAMES, type GotraChoice } from './src/data';
import { VIDHI } from './src/pujaVidhi';
import { PUJAS } from './src/data';
import type { PujaIconId } from './src/components/PujaIcon';
import LivePuja from './src/screens/LivePuja';
import Complete from './src/screens/Complete';
import Jaap from './src/screens/Jaap';
import { liveStreak, loadJaap, saveJaap, type JaapState } from './src/jaapStore';
import PujaInfoPage from './src/screens/PujaInfoPage';
import { PUJA_INFO } from './src/pujaInfo';
import type { Festival } from './src/festivals';
import { loadSettings, placeOf, saveSettings, type Settings } from './src/settings';
import { syncReminders, type RemindResult } from './src/reminders';

// Demo user. In the real app the name comes from Google sign-in.
const DEMO_NAME = 'रमेश जी'; // shown until someone creates an account

// The signed-up user's name, kept on the phone (the mobile number too, for reminders later).
function loadName(): string {
  try { return Storage.getItemSync('user-name') ?? DEMO_NAME; } catch { return DEMO_NAME; }
}

function loadPhone(): string | null {
  try { return Storage.getItemSync('user-phone'); } catch { return null; }
}

export default function App() {
  const [USER_NAME, setUserName] = useState(loadName);
  // Profile settings (voice, reminders, city). Loaded first: it sets the city the panchang uses.
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [remindStatus, setRemindStatus] = useState<RemindResult | null>(null);
  const runSync = (on: boolean, ask: boolean) => { syncReminders(on, ask).then(setRemindStatus, () => setRemindStatus('denied')); };
  const updateSettings = (s: Settings) => {
    saveSettings(s); // also moves the panchang to the new city
    // Turning reminders on asks for the notification permission; a new city moves the reminder days.
    if (s.remind !== settings.remind || s.city !== settings.city) runSync(s.remind, s.remind && !settings.remind);
    setSettings(s);
  };
  // Each time the app opens, schedule the next weeks of reminders again (no permission prompt here).
  useEffect(() => {
    runSync(settings.remind, false);
    // once, on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [jaap, setJaap] = useState<JaapState>(loadJaap);
  useEffect(() => { saveJaap(jaap); }, [jaap]);
  const [infoKey, setInfoKey] = useState<string | null>(null); // a puja info page opened from Home
  const [screen, setScreen] = useState<Screen>('welcome');
  // The chosen language is saved on the phone, so the app opens in it next time.
  const [lang, setLangState] = useState(() => { try { return Storage.getItemSync('app-lang') ?? 'hi'; } catch { return 'hi'; } });
  const setLang = (l: string) => { setLangState(l); setAppLanguage(l); Storage.setItem('app-lang', l).catch(() => {}); };
  const [gotra, setGotra] = useState<GotraChoice | null>(null);
  // Sankalp needs a gotra: the chosen one, else Kashyap (traditional default when unknown or skipped).
  const gotraName = gotra?.name ?? DEFAULT_GOTRA;
  const [startStep, setStartStep] = useState(0);
  const [puja, setPuja] = useState<{ name: string; icon: PujaIconId }>({ name: 'सत्यनारायण पूजा', icon: 'satyanarayan' });

  // Where the samagri list was opened from, so Back returns there.
  const [samagriFrom, setSamagriFrom] = useState<Screen>('home');
  // Where a puja was opened from (Home, Pujas tab, My Pujas, Today), for Back on the intro.
  // Gotra screen opened from Profile returns to Profile.
  const [greetFrom, setGreetFrom] = useState<Screen>('welcome');
  // Jaap opened from Home or Profile returns there.
  const [jaapFrom, setJaapFrom] = useState<Screen>('home');

  // My Pujas. Demo data to start: one puja paused at the katha, one finished earlier.
  const [ongoing, setOngoing] = useState<Ongoing[]>([{ icon: 'satyanarayan', step: 7 }]);
  const [done, setDone] = useState<DonePuja[]>([{ icon: 'ganesh', when: '15 दिसंबर 2026' }]);
  const onStep = useCallback((step: number) => {
    setOngoing((list) => [{ icon: puja.icon, step }, ...list.filter((o) => o.icon !== puja.icon)]);
  }, [puja.icon]);
  const finishPuja = () => {
    setOngoing((list) => list.filter((o) => o.icon !== puja.icon));
    const d = new Date();
    const months = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    setDone((list) => [{ icon: puja.icon, when: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}` }, ...list]);
    setScreen('done');
  };
  const onTab = (t: Tab) => setScreen(t);
  // Birth details for मेरा भविष्य, and where that page was opened from.
  const [birth, setBirth] = useState<Birth | null>(null);
  const [bhavishyaFrom, setBhavishyaFrom] = useState<Screen>('home');
  // AI Pandit ji chat, kept while the app is open.
  const [chat, setChat] = useState<ChatMsg[]>([]);
  // Where the Today page goes back to (Home, or the chat's bell).
  const [todayFrom, setTodayFrom] = useState<Screen>('home');
  const chatContext = (): ChatContext => {
    const p = panchangFor();
    const sp = specialsFor(p).slice(0, 3).map((s) => s.title).join(', ');
    const r = birth ? readingFor(birthStars(birth.y, birth.m, birth.d, birth.h, birth.min, birth.place)) : null;
    return {
      name: USER_NAME,
      gotra: gotra?.name ?? undefined,
      rashi: r?.rashi, nakshatra: r?.nakshatra,
      today: `${p.dateText}, ${p.vaar}, ${p.month} ${p.paksha} ${p.tithi}, नक्षत्र ${p.nakshatra}${sp ? `; विशेष: ${sp}` : ''} (${p.place.name})`,
    };
  };
  const openBhavishya = (from: Screen) => { setBhavishyaFrom(from); setScreen('bhavishya'); };

  const openLive = (step: number) => { setStartStep(step); setScreen('live'); };

  // Android back button: go back one screen. On Welcome and Home it does nothing here,
  // so Android's default runs (the app closes). Live puja handles back itself (it pauses).
  const backTarget: Partial<Record<Screen, Screen>> = {
    greet: greetFrom,
    finder: 'home',
    today: 'home',
    pujas: 'home',
    mine: 'home',
    profile: 'home',
    bhavishya: bhavishyaFrom,
    ask: 'home',
    intro: 'samagri',
    samagri: samagriFrom,
    live: 'home',
    done: 'home',
    jaap: jaapFrom,
    info: 'home',
  };
  const backRef = useRef(backTarget);
  backRef.current = backTarget;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const to = backRef.current[screenRef.current];
      if (!to) return false;
      setScreen(to);
      return true;
    });
    return () => sub.remove();
  }, []);

  let body;
  const openPuja = (id: string, from: Screen = 'home') => {
    const icon = id as PujaIconId;
    const p = PUJAS.find((x) => x.id === icon);
    setPuja({ name: p?.name ?? PUJA_NAMES[icon], icon });
    // First the samagri list, so everything is ready. Then Pandit ji comes and starts the puja.
    setSamagriFrom(from);
    setScreen('samagri');
  };

  switch (screen) {
    case 'info':
      body = infoKey && PUJA_INFO[infoKey]
        ? <PujaInfoPage info={PUJA_INFO[infoKey]} category={translate(lang, 'आने वाले त्योहार')} onBack={() => setScreen('home')} onAsk={() => setScreen('ask')} />
        : null;
      break;
    case 'jaap':
      body = <Jaap state={jaap} setState={setJaap} onBack={() => setScreen(jaapFrom)} />;
      break;
    case 'welcome':
      body = (
        <Welcome
          lang={lang}
          onLang={setLang}
          onContinue={(info) => {
            if (info) {
              const n = `${info.name} जी`;
              setUserName(n);
              Storage.setItem('user-name', n).catch(() => {});
              if (info.phone) Storage.setItem('user-phone', info.phone).catch(() => {});
              if (info.city !== settings.city) updateSettings({ ...settings, city: info.city });
              if (info.dob) setBirth({ ...info.dob, h: null, min: null, place: placeOf(info.city) });
            }
            setScreen('greet');
          }}
        />
      );
      break;
    case 'greet':
      body = <Greet name={USER_NAME} gotra={gotra} voice={settings.voice} onGotra={setGotra} onBack={() => { setScreen(greetFrom); setGreetFrom('welcome'); }} onNext={() => { setScreen(greetFrom === 'profile' ? 'profile' : 'home'); setGreetFrom('welcome'); }} />;
      break;
    case 'home':
      body = (
        <Home
          name={USER_NAME}
          onAsk={() => setScreen('ask')}
          onResume={() => { const o = ongoing[0] ?? { icon: 'satyanarayan', step: 0 }; setPuja({ name: PUJA_NAMES[o.icon], icon: o.icon }); openLive(o.step); }}
          onFinder={() => setScreen('finder')}
          onToday={() => setScreen('today')}
          onBhavishya={() => openBhavishya('home')}
          onJaap={() => { setJaapFrom('home'); setScreen('jaap'); }}
          jaapToday={jaap.today}
          jaapStreak={liveStreak(jaap)}
          onFestival={(f: Festival) => {
            if (f.info && PUJA_INFO[f.info]) { setInfoKey(f.info); setScreen('info'); }
            else if (f.puja) openPuja(f.puja, 'home');
            else setScreen('ask');
          }}
          onPuja={(id) => openPuja(id, 'home')}
          onTab={onTab}
        />
      );
      break;
    case 'today':
      body = <Today onBack={() => { setScreen(todayFrom); setTodayFrom('home'); }} onPuja={(id) => openPuja(id, 'today')} />;
      break;
    case 'pujas':
      body = <AllPujas onPuja={(id) => openPuja(id, 'pujas')} onTab={onTab} onBack={() => setScreen('home')} onAsk={() => setScreen('ask')} />;
      break;
    case 'mine':
      body = (
        <MyPujas
          ongoing={ongoing}
          done={done}
          onResume={(o) => { setPuja({ name: PUJA_NAMES[o.icon], icon: o.icon }); openLive(o.step); }}
          onAgain={(id) => openPuja(id, 'mine')}
          onBrowse={() => setScreen('pujas')}
          onTab={onTab}
          onBack={() => setScreen('home')}
        />
      );
      break;
    case 'profile':
      body = (
        <Profile
          name={USER_NAME}
          gotra={gotra}
          lang={lang}
          doneCount={done.length}
          onLang={setLang}
          onEditGotra={() => { setGreetFrom('profile'); setScreen('greet'); }}
          onBhavishya={() => openBhavishya('profile')}
          birthText={birth ? `${birth.d}/${birth.m}/${birth.y} · ${birth.place.name}` : null}
          onLogout={() => setScreen('welcome')}
          onTab={onTab}
          settings={settings}
          onSettings={updateSettings}
          remindStatus={remindStatus}
          jaap={jaap}
          onJaap={() => { setJaapFrom('profile'); setScreen('jaap'); }}
          onAskRemind={() => runSync(true, true)}
          onBack={() => setScreen('home')}
          onName={(n) => { const full = `${n} जी`; setUserName(full); Storage.setItem('user-name', full).catch(() => {}); }}
          phone={loadPhone()}
        />
      );
      break;
    case 'bhavishya':
      body = <Bhavishya name={USER_NAME} birth={birth} onSave={setBirth} onBack={() => setScreen(bhavishyaFrom)} onPuja={(id) => openPuja(id, 'bhavishya')} />;
      break;
    case 'ask':
      body = <AskPandit ctx={chatContext()} lang={lang} msgs={chat} setMsgs={setChat} onBack={() => setScreen('home')} onTab={onTab}
        onToday={() => { setTodayFrom('ask'); setScreen('today'); }}
        todayAlert={specialsFor(panchangFor()).some((s) => s.kind === 'festival' || s.kind === 'vrat')} />;
      break;
    case 'finder':
      body = <Finder onBack={() => setScreen('home')} onSamagri={(name, icon) => {
            setPuja({ name, icon });
            setSamagriFrom('finder');
            setScreen('samagri');
          }} />;
      break;
    case 'intro': {
      const intro = PUJA_INTRO[puja.icon];
      body = intro ? (
        <PanditIntro
          key={puja.icon}
          intro={{ ...intro, steps: VIDHI[puja.icon].map((st) => st.name) }}
          pujaName={puja.name}
          userName={USER_NAME}
          voiceOn={settings.voice}
          onBack={() => setScreen('samagri')}
          onStart={() => openLive(0)}
        />
      ) : null;
      break;
    }
    case 'samagri':
      body = <Samagri pujaName={puja.name} pujaIcon={puja.icon} userName={USER_NAME} gotra={gotraName} onBack={() => setScreen(samagriFrom)} onBuy={() => (PUJA_INTRO[puja.icon] ? setScreen('intro') : openLive(0))} />;
      break;
    case 'live':
      body = <LivePuja key={puja.icon + startStep} stages={VIDHI[puja.icon]} pujaName={puja.name} userName={USER_NAME} gotra={gotraName} startStep={startStep} voiceOn={settings.voice} onStep={onStep} onBack={() => setScreen('home')} onDone={finishPuja} />;
      break;
    case 'done':
      body = <Complete name={USER_NAME} pujaName={puja.name} stageCount={VIDHI[puja.icon].length} onHome={() => setScreen('home')} />;
      break;
  }

  const dark = screen !== 'home' && screen !== 'samagri' && screen !== 'welcome' && screen !== 'intro' && screen !== 'today' && screen !== 'pujas' && screen !== 'mine' && screen !== 'profile' && screen !== 'bhavishya' && screen !== 'ask';
  return (
    <LangContext.Provider value={lang}>
      <SafeAreaProvider>
        <StatusBar style={dark ? 'light' : 'dark'} />
        {body}
      </SafeAreaProvider>
    </LangContext.Provider>
  );
}
