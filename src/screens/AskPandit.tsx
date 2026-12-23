import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share,
  StyleSheet, Text, TextInput, View, type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import * as Speech from 'expo-speech';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { LANGUAGES } from '../data';
import { appInfoFor } from '../chatKnowledge';
import BottomNav, { type Tab } from '../components/BottomNav';
import { colors } from '../theme';
import { PageBack } from '../components/ui';
import { useT } from '../i18n';

// Chat server that calls Claude. On the emulator `adb reverse tcp:8787 tcp:8787` makes localhost reach this Mac.
// For a real phone, set this to the deployed server's https address.
export const CHAT_URL = 'http://localhost:8787/chat';

export type ChatPhoto = { uri: string; mediaType: 'image/jpeg'; data: string };
export type ChatMsg = {
  role: 'user' | 'assistant';
  text: string;
  at?: number; // when it was sent or received
  photo?: ChatPhoto; // a photo the user sent with the question
  summary?: { label: string; text: string }[]; // the "संक्षिप्त उत्तर" box
  followups?: string[]; // "आप ये भी पूछ सकते हैं" chips
  vote?: 1 | -1; // 👍 / 👎, kept on the phone
};
export type ChatContext = { name: string; gotra?: string; rashi?: string; nakshatra?: string; today?: string };

const PANDIT = require('../../assets/pandit-ji.jpg');


// "सभी देखें": ready questions by topic.
const TOPICS: { icon: string; title: string; q: string }[] = [
  { icon: '🪔', title: 'पूजा विधि', q: 'घर पर सरल पूजा की विधि बताइए' },
  { icon: '🌙', title: 'व्रत', q: 'एकादशी व्रत कैसे रखें?' },
  { icon: '🕉️', title: 'मंत्र', q: 'रोज़ जपने के लिए कोई सरल मंत्र बताइए' },
  { icon: '🎉', title: 'त्योहार', q: 'आने वाले त्योहार और उनकी पूजा बताइए' },
  { icon: '⭐', title: 'ज्योतिष', q: 'मेरी राशि के अनुसार आज क्या करूँ?' },
  { icon: '⏰', title: 'मुहूर्त', q: 'आज का शुभ मुहूर्त और राहु काल बताइए' },
  { icon: '📖', title: 'कथा', q: 'सत्यनारायण कथा संक्षेप में सुनाइए' },
  { icon: '🏠', title: 'संस्कार', q: 'नामकरण संस्कार कैसे करते हैं?' },
];

const ERR: Record<string, string> = {
  no_credentials: 'पंडित जी का सर्वर अभी चालू नहीं है (Claude की चाबी नहीं लगी)।',
  busy: 'अभी बहुत लोग पूछ रहे हैं, थोड़ी देर में फिर पूछिए।',
  too_large: 'फ़ोटो बहुत बड़ी है। कोई छोटी फ़ोटो भेजें।',
};

// Speech locale for each app language (listening and reading aloud).
const LOCALE: Record<string, string> = { hi: 'hi-IN', en: 'en-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', bn: 'bn-IN', gu: 'gu-IN' };

// Which voice should read a reply: by the script most of its letters are in.
const SCRIPTS: [RegExp, string][] = [
  [/[ऀ-ॿ]/g, 'deva'], [/[஀-௿]/g, 'ta-IN'], [/[ఀ-౿]/g, 'te-IN'], [/[ಀ-೿]/g, 'kn-IN'],
  [/[ঀ-৿]/g, 'bn-IN'], [/[઀-૿]/g, 'gu-IN'], [/[A-Za-z]/g, 'en-IN'],
];
function voiceFor(text: string, lang: string): string {
  let best = 'deva';
  let most = 0;
  for (const [re, loc] of SCRIPTS) {
    const n = text.match(re)?.length ?? 0;
    if (n > most) { most = n; best = loc; }
  }
  return best === 'deva' ? (lang === 'mr' ? 'mr-IN' : 'hi-IN') : best;
}

const MIC_ERR: Record<string, string> = {
  'not-allowed': 'माइक की अनुमति नहीं मिली। फ़ोन की सेटिंग में माइक चालू करें।',
  'language-not-supported': 'इस फ़ोन पर इस भाषा में सुनना उपलब्ध नहीं है। कोई और भाषा चुनें या लिखकर पूछें।',
  network: 'सुनने के लिए इंटरनेट चाहिए।',
};

const timeText = (t?: number) => {
  if (!t) return '';
  const d = new Date(t);
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
// The time a message was sent (read outside render).
const stamp = () => Date.now();
const plain = (t: string) => t.replace(/\*\*/g, '').replace(/[#_`]/g, '');

// Icon for a "संक्षिप्त उत्तर" row, by its label.
const rowIcon = (label: string) =>
  /समय|कब|time|when|वेळ|நேர|సమయ|ಸಮಯ|সময়|સમય/i.test(label) ? '🗓️'
    : /कैसे|how|विधि|कसे|எப்படி|ఎలా|ಹೇಗೆ|কিভাবে|કેવી/i.test(label) ? '✅'
      : /सामग्री|samagri|items/i.test(label) ? '🧺'
        : /मंत्र|mantra/i.test(label) ? '🕉️'
          : /ध्यान|note|care/i.test(label) ? '💡' : '✨';

// **bold** words and "- " list lines, as the reply is written.
function RichText({ text, style }: { text: string; style: object }) {
  const lines = text.split('\n').map((l) => l.replace(/^\s*[-*]\s+/, '• ').replace(/^#+\s*/, ''));
  return (
    <Text style={style}>
      {lines.map((line, i) => (
        <Text key={i}>
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith('**') && part.endsWith('**') && part.length > 4
              ? <Text key={j} style={{ fontWeight: '800', color: colors.maroon }}>{part.slice(2, -2)}</Text>
              : <Text key={j}>{part}</Text>,
          )}
          {i < lines.length - 1 ? '\n' : ''}
        </Text>
      ))}
    </Text>
  );
}

type Props = {
  ctx: ChatContext;
  lang: string;
  msgs: ChatMsg[];
  setMsgs: (m: ChatMsg[]) => void;
  onBack: () => void;
  onTab?: (t: Tab) => void;
  onToday: () => void; // bell
  todayAlert: boolean; // red dot: today has a vrat or festival
};

export default function AskPandit({ ctx, lang, msgs, setMsgs, onBack, onTab, onToday, todayAlert }: Props) {
  const t = useT();
  // The bottom part hides while typing, so the keyboard doesn't push it over the chat.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<ChatPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  const [voice, setVoice] = useState(true);
  const [talking, setTalking] = useState(false);
  const [greetAt] = useState(stamp);
  const scroll = useRef<ScrollViewInstance>(null);
  const [menu, setMenu] = useState(false);
  const [topics, setTopics] = useState(false);
  // Asking by voice: the language to listen in (starts as the app's language).
  const [micLang, setMicLang] = useState(LOCALE[lang] ? lang : 'hi');
  const [listening, setListening] = useState(false);
  const [langSheet, setLangSheet] = useState(false);
  const micOn = useRef(false);
  // Voice mode: listen, answer aloud, then listen again, until it is turned off.
  const [voiceMode, setVoiceMode] = useState(false);
  const voiceModeRef = useRef(false);
  const alive = useRef(true);
  const micLangName = LANGUAGES.find((l) => l.id === micLang)?.native ?? 'हिंदी';

  useEffect(() => () => { alive.current = false; Speech.stop(); }, []);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80); }, [msgs.length, busy]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1600);
    return () => clearTimeout(t);
  }, [toast]);

  const speak = (say: string, then?: () => void) => {
    Speech.stop();
    if (!voice && !voiceModeRef.current) { then?.(); return; }
    setTalking(true);
    const done = () => { setTalking(false); then?.(); };
    Speech.speak(plain(say), { language: voiceFor(say, micLang), rate: 0.95, pitch: 0.9, onDone: done, onStopped: () => setTalking(false), onError: done });
  };

  const send = async (q: string, spokenIn?: string) => {
    const question = q.trim();
    if ((!question && !photo) || busy) return;
    const next: ChatMsg[] = [...msgs, { role: 'user', text: question, at: stamp(), ...(photo ? { photo } : {}) }];
    setMsgs(next);
    setText('');
    setPhoto(null);
    setErr('');
    setBusy(true);
    Speech.stop();
    try {
      const r = await fetch(CHAT_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, text: m.text, ...(m.photo ? { image: { mediaType: m.photo.mediaType, data: m.photo.data } } : {}) })),
          context: {
            ...ctx,
            // The app's own text for the puja being asked about, so the answer matches the app.
            appInfo: appInfoFor(next.filter((m) => m.role === 'user').map((m) => m.text)),
            askedIn: spokenIn,
          },
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.reply) throw new Error(j.error ?? 'server');
      setMsgs([...next, { role: 'assistant', text: j.reply, at: stamp(), summary: j.summary ?? [], followups: j.followups ?? [] }]);
      // In voice mode, listen again once Pandit ji has finished speaking.
      speak(j.reply, () => { if (voiceModeRef.current && alive.current) startMic(); });
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setErr(ERR[code] ?? 'पंडित जी से जुड़ नहीं पाए। इंटरनेट देखें और फिर पूछें।');
    } finally {
      setBusy(false);
    }
  };

  const vote = (i: number, v: 1 | -1) => setMsgs(msgs.map((m, k) => (k === i ? { ...m, vote: m.vote === v ? undefined : v } : m)));
  const copy = async (msg: string) => { await Clipboard.setStringAsync(plain(msg)); setToast('कॉपी हो गया'); };
  const share = (msg: string) => { Share.share({ message: `${plain(msg)}\n\n${t('- AI पंडित जी, PanditJii AI ऐप से')}` }).catch(() => {}); };
  const listenTo = (msg: string) => { setVoice(true); setTalking(true); Speech.stop(); Speech.speak(plain(msg), { language: voiceFor(msg, micLang), rate: 0.95, pitch: 0.9, onDone: () => setTalking(false), onStopped: () => setTalking(false), onError: () => setTalking(false) }); };

  // ---- a photo with the question ----
  const pickPhoto = async () => {
    setErr('');
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      const a = r.canceled ? null : r.assets?.[0];
      if (!a) return;
      // Make it small: at most 1024 px wide, JPEG, so it sends quickly.
      const ctxImg = ImageManipulator.manipulate(a.uri);
      if ((a.width ?? 0) > 1024) ctxImg.resize({ width: 1024 });
      const ref = await ctxImg.renderAsync();
      const out = await ref.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
      if (out.base64) setPhoto({ uri: out.uri, mediaType: 'image/jpeg', data: out.base64 });
    } catch {
      setErr('फ़ोटो नहीं खुल पाई। कोई और फ़ोटो चुनें।');
    }
  };

  // ---- asking by voice ----
  const stopMic = () => {
    micOn.current = false;
    setListening(false);
    ExpoSpeechRecognitionModule.abort();
  };
  const startMic = async () => {
    if (busy) return;
    if (micOn.current) { stopMic(); return; }
    Speech.stop();
    setTalking(false);
    setErr('');
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!p.granted) { setErr(MIC_ERR['not-allowed']); setVoiceMode(false); voiceModeRef.current = false; return; }
    micOn.current = true;
    setListening(true);
    setText('');
    ExpoSpeechRecognitionModule.start({ lang: LOCALE[micLang], interimResults: true, continuous: false });
  };
  const toggleVoiceMode = () => {
    const on = !voiceModeRef.current;
    voiceModeRef.current = on;
    setVoiceMode(on);
    if (on) { setToast('वॉइस मोड चालू: बोलिए, पंडित जी बोलकर जवाब देंगे'); if (!micOn.current) startMic(); }
    else { if (micOn.current) stopMic(); Speech.stop(); setTalking(false); }
  };
  useSpeechRecognitionEvent('result', (e) => {
    if (!micOn.current) return;
    const said = e.results[0]?.transcript ?? '';
    setText(said);
    if (e.isFinal && said.trim()) {
      micOn.current = false;
      setListening(false);
      send(said, LANGUAGES.find((l) => l.id === micLang)?.en);
    }
  });
  useSpeechRecognitionEvent('end', () => { micOn.current = false; setListening(false); });
  useSpeechRecognitionEvent('error', (e) => {
    if (!micOn.current) return;
    micOn.current = false;
    setListening(false);
    if (e.error === 'no-speech' || e.error === 'speech-timeout') {
      setErr(voiceModeRef.current ? 'कुछ सुनाई नहीं दिया, वॉइस मोड रुक गया। फिर से चालू करें।' : 'कुछ सुनाई नहीं दिया। माइक दबाकर फिर से बोलें।');
      voiceModeRef.current = false;
      setVoiceMode(false);
    } else if (e.error !== 'aborted') setErr(MIC_ERR[e.error] ?? 'सुन नहीं पाए। फिर से कोशिश करें या लिखकर पूछें।');
  });
  useEffect(() => () => { voiceModeRef.current = false; if (micOn.current) { micOn.current = false; ExpoSpeechRecognitionModule.abort(); } }, []);

  const last = msgs[msgs.length - 1];
  const followups = last?.role === 'assistant' && !busy ? last.followups ?? [] : [];
  const canSend = !busy && (text.trim() !== '' || photo !== null);
  const toggleVoice = () => { if (voice) { Speech.stop(); setTalking(false); } setVoice(!voice); };

  return (
    <SafeAreaView style={styles.root} edges={onTab && !typing ? ['top'] : ['top', 'bottom']}>
      {/* header */}
      <View style={styles.header}>
        <PageBack onPress={onBack} />
        <Pressable onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel={t('मेनू')} style={styles.iconBtn} hitSlop={6}>
          <Icon size={30} color={ORANGE}><Path d="M3 6h18M3 12h18M3 18h18" /></Icon>
        </Pressable>
        <View style={styles.brandRow}>
          <View style={styles.lotusBadge}><Lotus size={38} color={colors.white} /></View>
          <View>
            <Text style={styles.brand}>{t('पंडित जी')}</Text>
            <Text style={styles.brandSub}>{t('आपका AI आध्यात्मिक सहायक')}</Text>
          </View>
        </View>
        <Pressable onPress={() => { Speech.stop(); onToday(); }} accessibilityRole="button" accessibilityLabel={todayAlert ? t('आज का दिन, आज व्रत या त्योहार है') : t('आज का दिन')} style={styles.iconBtn} hitSlop={6}>
          <Icon size={30} color={ORANGE}><Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><Path d="M13.73 21a2 2 0 0 1-3.46 0" /></Icon>
          {todayAlert && <View style={styles.dot} />}
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 14, paddingBottom: 12, gap: 14 }} keyboardShouldPersistTaps="handled">
          {/* hero card */}
          <View style={styles.hero}>
            <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 10 10" accessible={false}>
              <Defs>
                <LinearGradient id="heroBg" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0.35" stopColor="#FED7AA" />
                  <Stop offset="1" stopColor="#FFF4E6" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="10" height="10" fill="url(#heroBg)" />
            </Svg>
            <View style={styles.heroPhoto}>
              <Image source={PANDIT} style={styles.heroImg} accessibilityLabel={t('AI पंडित जी')} />
              {/* soft edge so the photo blends into the card */}
              <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 10 10" accessible={false}>
                <Defs>
                  <LinearGradient id="heroFade" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0.45" stopColor="#FED7AA" stopOpacity="0" />
                    <Stop offset="1" stopColor="#FED7AA" stopOpacity="1" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="10" height="10" fill="url(#heroFade)" />
              </Svg>
              {talking && <View style={styles.speaking}><Text style={{ fontSize: 13 }}>🔊</Text></View>}
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>{t('नमस्ते! मैं पंडित जी 🙏')}</Text>
              <Text style={styles.heroSub}>{t('पूजा, व्रत, मंत्र, त्योहार, ज्योतिष और धर्म से जुड़े आपके सवालों का सरल उत्तर दूँगा।')}</Text>
              <Text style={styles.heroAi}>{t('मैं AI हूँ, असली पंडित नहीं।')}</Text>
            </View>
          </View>

          {/* services */}
          <View style={styles.secHead}>
            <Text style={styles.secTitle}>{t('पूजा एवं सेवाएँ')}</Text>
            <Pressable onPress={() => setTopics(true)} accessibilityRole="button" accessibilityLabel={t('सभी सेवाएँ देखें')} hitSlop={8}>
              <Text style={styles.secMore}>{t('सभी देखें ›')}</Text>
            </Pressable>
          </View>
          <View style={styles.tiles}>
            {SERVICES.map((s) => (
              <Pressable key={s.title} onPress={() => send(t(s.q))} disabled={busy} accessibilityRole="button" accessibilityLabel={`${t(s.title)}: ${t(s.q)}`} style={styles.tile}>
                {s.icon}
                <Text style={styles.tileText}>{t(s.title)}</Text>
              </Pressable>
            ))}
          </View>

          {/* chat */}
          <Row>
            <Text style={styles.msg}>{t('नमस्ते {name}! पूजा, व्रत, मंत्र, त्योहार या धर्म से जुड़ा सवाल लिखकर पूछिए, या 🎙 दबाकर अपनी भाषा में बोलिए।', { name: ctx.name })}</Text>
            <Text style={styles.time}>{timeText(Math.min(greetAt, msgs[0]?.at ?? greetAt))}</Text>
          </Row>

          {msgs.map((m, i) =>
            m.role === 'user' ? (
              <View key={i} style={[styles.bubble, styles.me]}>
                {m.photo && <Image source={{ uri: m.photo.uri }} style={styles.sentPhoto} accessibilityLabel={t('भेजी गई फ़ोटो')} />}
                {m.text !== '' && <Text style={[styles.msg, styles.meText]}>{m.text}</Text>}
                <Text style={[styles.time, { color: '#FFEDD5' }]}>{timeText(m.at)}  {msgs[i + 1]?.role === 'assistant' ? '✓✓' : '✓'}</Text>
              </View>
            ) : (
              <View key={i} style={{ gap: 6 }}>
                <Row>
                  <RichText text={m.text} style={styles.msg} />
                  {m.summary && m.summary.length > 0 && (
                    <View style={styles.summary}>
                      <View style={{ flex: 1, gap: 6 }}>
                        <Text style={styles.summaryTitle}>{t('🪷 संक्षिप्त उत्तर')}</Text>
                        {m.summary.map((r, k) => (
                          <Text key={k} style={styles.summaryRow}>
                            <Text>{rowIcon(r.label)}  </Text>
                            <Text style={styles.summaryLabel}>{r.label} : </Text>
                            <Text>{r.text}</Text>
                          </Text>
                        ))}
                      </View>
                      <Text style={styles.diya} accessible={false}>🪔</Text>
                    </View>
                  )}
                  <Text style={styles.time}>{timeText(m.at)}</Text>
                </Row>
                <View style={styles.actions}>
                  <Act label={t('अच्छा जवाब')} on={m.vote === 1} onPress={() => vote(i, 1)}>
                    <Path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                  </Act>
                  <Act label={t('जवाब ठीक नहीं')} on={m.vote === -1} onPress={() => vote(i, -1)}>
                    <Path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
                  </Act>
                  <Act label={t('कॉपी करें')} onPress={() => copy(m.text)}>
                    <Rect x="9" y="9" width="13" height="13" rx="2" /><Path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </Act>
                  <Act label={t('शेयर करें')} onPress={() => share(m.text)}>
                    <Circle cx="18" cy="5" r="3" /><Circle cx="6" cy="12" r="3" /><Circle cx="18" cy="19" r="3" /><Path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
                  </Act>
                  <Act label={t('जवाब सुनें')} onPress={() => listenTo(m.text)}>
                    <Path d="M11 5L6 9H2v6h4l5 4V5z" /><Path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </Act>
                </View>
              </View>
            ),
          )}

          {followups.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={styles.chipsHead}>{t('आप ये भी पूछ सकते हैं')}</Text>
              <View style={styles.chips}>
                {followups.map((c) => (
                  <Pressable key={c} onPress={() => send(c)} accessibilityRole="button" style={styles.chip}>
                    <Text style={styles.chipText}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {busy && (
            <Row>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color={ORANGE} />
                <Text style={styles.msg}>{t('पंडित जी सोच रहे हैं…')}</Text>
              </View>
            </Row>
          )}
          {err !== '' && <Text style={styles.err}>{t(err)}</Text>}
          <Text style={styles.note}>{t('AI के जवाब गलत हो सकते हैं। सेहत, पैसे या कानूनी फ़ैसलों के लिए जानकार से सलाह लें।')}</Text>
        </ScrollView>

        {listening && (
          <Pressable onPress={() => { stopMic(); setLangSheet(true); }} accessibilityRole="button" accessibilityLabel={t('सुन रहे हैं, {lang} में। भाषा बदलें', { lang: micLangName })} style={styles.strip}>
            <Text style={styles.stripText}>{t('🎙 सुन रहे हैं… {lang} में बोलिए', { lang: micLangName })}</Text>
            <Text style={styles.stripLink}>{t('भाषा बदलें')}</Text>
          </Pressable>
        )}
        {voiceMode && !listening && (
          <Pressable onPress={toggleVoiceMode} accessibilityRole="button" accessibilityLabel={t('वॉइस मोड बंद करें')} style={styles.strip}>
            <Text style={styles.stripText}>{t('〰️ वॉइस मोड चालू')}</Text>
            <Text style={styles.stripLink}>{t('बंद करें')}</Text>
          </Pressable>
        )}

        {photo && (
          <View style={styles.preview}>
            <Image source={{ uri: photo.uri }} style={styles.previewImg} accessibilityLabel={t('चुनी गई फ़ोटो')} />
            <Text style={[styles.note, { flex: 1, textAlign: 'left' }]}>{t('फ़ोटो साथ जाएगी। चाहें तो सवाल भी लिखें।')}</Text>
            <Pressable onPress={() => setPhoto(null)} accessibilityRole="button" accessibilityLabel={t('फ़ोटो हटाएँ')} style={styles.previewX}><Text style={{ fontSize: 16, fontWeight: '800', color: colors.maroon }}>✕</Text></Pressable>
          </View>
        )}

        {/* input bar */}
        <View style={styles.inputBar}>
          <Pressable onPress={pickPhoto} disabled={busy} accessibilityRole="button" accessibilityLabel={t('फ़ोटो भेजें')} style={styles.photoBtn} hitSlop={4}>
            <Icon size={30} color={colors.ink}><Rect x="3" y="3" width="18" height="18" rx="2" /><Circle cx="8.5" cy="8.5" r="1.5" /><Path d="M21 15l-5-5L5 21" /></Icon>
          </Pressable>
          <View style={styles.inputBox}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t('अपना प्रश्न लिखें…')}
              placeholderTextColor="#A8A29E"
              style={styles.input}
              multiline
              maxLength={1000}
              accessibilityLabel={t('अपना प्रश्न लिखें')}
            />
            <Pressable onPress={startMic} disabled={busy} accessibilityRole="button" accessibilityLabel={listening ? t('सुनना बंद करें') : t('{lang} में बोलकर पूछें', { lang: micLangName })} style={[styles.micBtn, listening && styles.micOn]}>
              {listening
                ? <Text style={{ fontSize: 16, color: colors.white }}>■</Text>
                : <Icon size={26} color={ORANGE}><Path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><Path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" /></Icon>}
            </Pressable>
          </View>
          <Pressable onPress={() => send(text)} disabled={!canSend} accessibilityRole="button" accessibilityLabel={t('भेजें')} style={[styles.send, !canSend && { opacity: 0.5 }]}>
            <Svg width={26} height={26} viewBox="0 0 24 24" accessible={false}><Path d="M3 20.5L22 12 3 3.5 3 10l13 2-13 2z" fill={colors.white} /></Svg>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
      {toast !== '' && <View style={styles.toast} pointerEvents="none"><Text style={styles.toastText}>{t(toast)}</Text></View>}
      {onTab && !typing && <BottomNav active="ask" onTab={(t) => { Speech.stop(); onTab(t); }} />}

      {/* ☰ menu */}
      <Sheet visible={menu} onClose={() => setMenu(false)} title={t('मेनू')}>
        <MenuItem icon="🆕" label={t('नई बातचीत शुरू करें')} onPress={() => { Speech.stop(); setMsgs([]); setMenu(false); }} />
        <MenuItem icon="🌐" label={t('बोलने की भाषा: {lang}', { lang: micLangName })} onPress={() => { setMenu(false); if (micOn.current) stopMic(); setLangSheet(true); }} />
        <MenuItem icon="〰️" label={voiceMode ? t('वॉइस मोड: चालू (बंद करें)') : t('वॉइस मोड: बोलकर पूछें, बोलकर जवाब सुनें')} onPress={() => { setMenu(false); toggleVoiceMode(); }} />
        <MenuItem icon={voice ? '🔊' : '🔇'} label={voice ? t('पंडित जी की आवाज़: चालू (बंद करें)') : t('पंडित जी की आवाज़: बंद (चालू करें)')} onPress={() => { toggleVoice(); setMenu(false); }} />
        <MenuItem icon="📅" label={t('आज का दिन (तिथि और व्रत)')} onPress={() => { setMenu(false); Speech.stop(); onToday(); }} />
        <MenuItem icon="👤" label={t('मेरी प्रोफ़ाइल')} onPress={() => { setMenu(false); Speech.stop(); onTab?.('profile'); }} />
      </Sheet>

      {/* all topics */}
      <Sheet visible={topics} onClose={() => setTopics(false)} title={t('किस बारे में पूछेंगे?')}>
        <View style={styles.topicGrid}>
          {TOPICS.map((tp) => (
            <Pressable key={tp.title} onPress={() => { setTopics(false); send(t(tp.q)); }} accessibilityRole="button" accessibilityLabel={`${t(tp.title)}: ${t(tp.q)}`} style={styles.topic}>
              <Text style={{ fontSize: 24 }}>{tp.icon}</Text>
              <Text style={styles.topicTitle}>{t(tp.title)}</Text>
            </Pressable>
          ))}
        </View>
        <MenuItem icon="🪔" label={t('सभी पूजाएँ देखें')} onPress={() => { setTopics(false); Speech.stop(); onTab?.('pujas'); }} />
      </Sheet>

      {/* speaking language */}
      <Sheet visible={langSheet} onClose={() => setLangSheet(false)} title={t('किस भाषा में बोलेंगे?')} sub={t('पंडित जी उसी भाषा में जवाब देंगे।')}>
        <View style={styles.langGrid}>
          {LANGUAGES.map((x) => {
            const on = x.id === micLang;
            return (
              <Pressable key={x.id} onPress={() => { setMicLang(x.id); setLangSheet(false); }} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.lang, on && styles.langOn]}>
                <Text style={[styles.langNative, on && { color: colors.white }]}>{x.native}</Text>
                <Text style={[styles.langEn, on && { color: '#FFEDD5' }]}>{x.en}</Text>
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </SafeAreaView>
  );
}

const ORANGE = '#EA580C';

// Outline icon in the mockup's style (24-unit grid, round strokes).
function Icon({ size = 24, color = ORANGE, children }: { size?: number; color?: string; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {children}
    </Svg>
  );
}

const SERVICES: { title: string; q: string; icon: React.ReactNode }[] = [
  { title: 'पूजा विधि', q: 'घर पर सरल पूजा की विधि बताइए', icon: (
    <Icon size={40}><Path d="M3 13h18c0 4-4 7-9 7s-9-3-9-7z" /><Path d="M12 10c-1.6-1.4-1.6-3.6 0-6 1.6 2.4 1.6 4.6 0 6z" /><Path d="M8 20h8" /></Icon>
  ) },
  { title: 'व्रत और\nत्योहार', q: 'आने वाले व्रत और त्योहार बताइए', icon: (
    <Icon size={40}><Rect x="3" y="4" width="18" height="17" rx="2" /><Path d="M16 2v4M8 2v4M3 10h18" /></Icon>
  ) },
  { title: 'मंत्र', q: 'रोज़ जपने के लिए कोई सरल मंत्र बताइए', icon: <Text style={{ fontSize: 34, lineHeight: 42, color: ORANGE, fontWeight: '700' }}>ॐ</Text> },
  { title: 'ज्योतिष', q: 'मेरी राशि के अनुसार आज क्या करूँ?', icon: (
    <Icon size={40}><Path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" /><Path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" /></Icon>
  ) },
  { title: 'उपाय', q: 'मन की शांति के लिए कोई सरल आध्यात्मिक उपाय बताइए', icon: <Lotus size={42} /> },
];

function Lotus({ size = 34, color }: { size?: number; color?: string }) {
  const a = color ?? '#EA580C';
  const b = color ?? '#F59E0B';
  return (
    <Svg width={size} height={size * 0.7} viewBox="0 0 48 34" accessible={false}>
      <Path d="M24 4 C29 11 29 20 24 28 C19 20 19 11 24 4 Z" fill="none" stroke={a} strokeWidth="2.2" />
      <Path d="M24 28 C18 22 12 17 6 16 C8 24 15 29 24 28 Z" fill="none" stroke={a} strokeWidth="2.2" />
      <Path d="M24 28 C30 22 36 17 42 16 C40 24 33 29 24 28 Z" fill="none" stroke={a} strokeWidth="2.2" />
      <Path d="M24 28 C16 26 7 25 2 27 C8 32 17 32 24 28 Z" fill="none" stroke={b} strokeWidth="2.2" />
      <Path d="M24 28 C32 26 41 25 46 27 C40 32 31 32 24 28 Z" fill="none" stroke={b} strokeWidth="2.2" />
    </Svg>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Image source={PANDIT} style={styles.avatar} accessible={false} />
      <View style={[styles.bubble, styles.them]}>{children}</View>
    </View>
  );
}

function Act({ label, on, onPress, children }: { label: string; on?: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={on === undefined ? undefined : { selected: on }} style={[styles.act, on && styles.actOn]}>
      <Icon size={24} color={on ? ORANGE : colors.ink}>{children}</Icon>
    </Pressable>
  );
}

function Sheet({ visible, onClose, title, sub, children }: { visible: boolean; onClose: () => void; title: string; sub?: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.dim}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel={t('बंद करें')} />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <Text style={styles.sheetTitle}>{title}</Text>
          {sub && <Text style={styles.sub}>{sub}</Text>}
          {children}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function MenuItem({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.menuItem}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={styles.menuText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFAF4' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 6, paddingBottom: 8 },
  iconBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  brandRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  lotusBadge: { width: 58, height: 58, borderRadius: 29, backgroundColor: ORANGE, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 28, fontWeight: '800', color: '#3B0A0D', lineHeight: 34 },
  brandSub: { fontSize: 12.5, color: colors.ink },
  dot: { position: 'absolute', top: 9, right: 11, width: 10, height: 10, borderRadius: 5, backgroundColor: '#DC2626', borderWidth: 1.5, borderColor: '#FFFAF4' },
  hero: { flexDirection: 'row', borderRadius: 22, overflow: 'hidden', height: 180 },
  heroPhoto: { width: '40%', height: '100%' },
  heroImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', resizeMode: 'cover' },
  speaking: { position: 'absolute', left: 8, top: 8, backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  heroText: { flex: 1, paddingVertical: 16, paddingRight: 14, paddingLeft: 6, gap: 6, justifyContent: 'center' },
  heroTitle: { fontSize: 21, fontWeight: '800', color: '#3B0A0D' },
  heroSub: { fontSize: 14, lineHeight: 21, color: '#3B1510' },
  heroAi: { fontSize: 11.5, color: '#7C2D12' },
  secHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  secTitle: { fontSize: 21, fontWeight: '800', color: '#3B0A0D' },
  secMore: { fontSize: 15, color: colors.ink, fontWeight: '600' },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, minHeight: 100, borderRadius: 16, backgroundColor: '#FFF4E6', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 2, elevation: 1, shadowColor: '#C2410C', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  tileText: { fontSize: 13.5, color: colors.ink, textAlign: 'center', lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: '#FDBA74', marginTop: 2 },
  bubble: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, maxWidth: '86%', gap: 6 },
  them: { flexShrink: 1, backgroundColor: colors.white, borderTopLeftRadius: 8, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  me: { alignSelf: 'flex-end', backgroundColor: ORANGE, borderBottomRightRadius: 8 },
  meText: { color: colors.white, fontWeight: '600' },
  msg: { fontSize: 16.5, lineHeight: 26, color: colors.ink },
  time: { alignSelf: 'flex-end', fontSize: 12, color: '#78716C' },
  sentPhoto: { width: 200, height: 150, borderRadius: 12 },
  summary: { flexDirection: 'row', gap: 8, backgroundColor: '#FFF7E8', borderRadius: 14, borderWidth: 1, borderColor: '#FCD9A8', padding: 10 },
  summaryTitle: { fontSize: 15, fontWeight: '800', color: '#C2410C' },
  summaryRow: { fontSize: 14, lineHeight: 21, color: colors.ink },
  summaryLabel: { fontWeight: '800', color: '#9A3412' },
  diya: { fontSize: 38, alignSelf: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 66 },
  act: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  actOn: { backgroundColor: '#FFEDD5' },
  chipsHead: { fontSize: 14, fontWeight: '700', color: '#7C2D12', marginLeft: 58 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginLeft: 58 },
  chip: { borderRadius: 999, borderWidth: 1.5, borderColor: '#FDBA74', backgroundColor: colors.white, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  chipText: { fontSize: 14, color: '#7C2D12', fontWeight: '600' },
  err: { fontSize: 14, color: '#B91C1C', textAlign: 'center' },
  note: { fontSize: 11.5, color: colors.muted, textAlign: 'center' },
  strip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 12, marginTop: 4, borderRadius: 12, backgroundColor: '#FFEDD5', paddingHorizontal: 14, minHeight: 40 },
  stripText: { fontSize: 14, fontWeight: '700', color: '#9A3412' },
  stripLink: { fontSize: 13.5, fontWeight: '700', color: ORANGE, textDecorationLine: 'underline' },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12, marginTop: 6, backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 6 },
  previewImg: { width: 48, height: 48, borderRadius: 8 },
  previewX: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginHorizontal: 12, marginTop: 8, marginBottom: 8, padding: 8, borderRadius: 26, backgroundColor: '#FFF4E6' },
  photoBtn: { width: 44, height: 52, alignItems: 'center', justifyContent: 'center' },
  inputBox: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', minHeight: 52, borderRadius: 26, backgroundColor: colors.white, paddingLeft: 16, paddingRight: 4 },
  input: { flex: 1, maxHeight: 120, paddingVertical: 13, fontSize: 16, color: colors.ink },
  micBtn: { width: 44, height: 44, borderRadius: 22, marginBottom: 4, alignItems: 'center', justifyContent: 'center' },
  micOn: { backgroundColor: '#B91C1C' },
  send: { width: 54, height: 54, borderRadius: 27, backgroundColor: ORANGE, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  toast: { position: 'absolute', alignSelf: 'center', bottom: 150, backgroundColor: 'rgba(28,25,23,0.88)', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  toastText: { color: colors.white, fontSize: 13.5, fontWeight: '600' },
  dim: { flex: 1, backgroundColor: 'rgba(20,20,20,0.5)' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  sheetTitle: { fontSize: 19, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 13, color: colors.muted },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderBottomWidth: 1, borderBottomColor: '#FFF1E0' },
  menuText: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.ink },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  topic: { width: '23%', flexGrow: 1, minHeight: 76, borderRadius: 14, borderWidth: 1.5, borderColor: colors.line, backgroundColor: '#FFF7E8', alignItems: 'center', justifyContent: 'center', gap: 4 },
  topicTitle: { fontSize: 13.5, fontWeight: '700', color: colors.maroon },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lang: { width: '23%', flexGrow: 1, minHeight: 60, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  langOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  langNative: { fontSize: 16, fontWeight: '700', color: colors.ink },
  langEn: { fontSize: 11, color: colors.muted },
});
