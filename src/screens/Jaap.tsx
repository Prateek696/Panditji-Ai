import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Svg, { Circle, Path } from 'react-native-svg';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { countChants } from '../jaapCount';
import { addChants, liveStreak, MILESTONES, type JaapState } from '../jaapStore';
import { useT } from '../i18n';

// जाप माला: pick a mantra, tap the big mala once per chant. 108 beads make one mala.
// A short buzz on every bead, a longer one when a mala is complete.
// "बोलकर गिनें": the mic listens (Hindi speech-to-text) and adds one bead for every chant it hears.
// Android's recognizer stops after each phrase, so we start it again until the user stops.
// SAMPLE mantra texts: the religious team must check them before launch.
// The count is saved on the phone (jaapStore), with a streak of days in a row.

export const MANTRAS: { id: string; name: string; text: string; tint: string }[] = [
  { id: 'shiv', name: 'शिव', text: 'ॐ नमः शिवाय', tint: '#5C7CFA' },
  { id: 'ganesh', name: 'गणेश', text: 'ॐ गं गणपतये नमः', tint: '#F76707' },
  { id: 'gayatri', name: 'गायत्री', text: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥', tint: '#F59F00' },
  { id: 'hanuman', name: 'हनुमान', text: 'ॐ हं हनुमते नमः', tint: '#E03131' },
  { id: 'vishnu', name: 'विष्णु', text: 'ॐ नमो भगवते वासुदेवाय', tint: '#1C7ED6' },
  { id: 'ram', name: 'राम', text: 'श्री राम जय राम जय जय राम', tint: '#E8590C' },
  { id: 'krishna', name: 'कृष्ण', text: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे\nहरे राम हरे राम राम राम हरे हरे', tint: '#7048E8' },
  { id: 'lakshmi', name: 'लक्ष्मी', text: 'ॐ श्रीं महालक्ष्म्यै नमः', tint: '#D6336C' },
];

const BEADS = 108;
const SIZE = 300;
const R = 128;

function Mala({ count, tint }: { count: number; tint: string }) {
  const c = SIZE / 2;
  return (
    <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
      <Circle cx={c} cy={c} r={R} stroke="#5A2A1E" strokeWidth={1.2} fill="none" />
      {Array.from({ length: BEADS }, (_, i) => {
        // start just after the top (the sumeru bead) and go clockwise
        const a = ((i + 0.5) / BEADS) * Math.PI * 2 - Math.PI / 2;
        const done = i < count;
        return <Circle key={i} cx={c + R * Math.cos(a)} cy={c + R * Math.sin(a)} r={done ? 3.6 : 3} fill={done ? '#F5B841' : '#6B3A2C'} />;
      })}
      {/* sumeru bead and tassel at the top */}
      <Circle cx={c} cy={c - R} r={7} fill={tint} stroke="#FFE8A3" strokeWidth={1.5} />
    </Svg>
  );
}

type Props = { state: JaapState; setState: (f: (s: JaapState) => JaapState) => void; onBack: () => void };

export default function Jaap({ state, setState, onBack }: Props) {
  const t = useT();
  const mantra = MANTRAS.find((m) => m.id === state.mantra) ?? MANTRAS[0];
  const [pulse] = useState(() => new Animated.Value(1));
  const [done, setDone] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [milestone, setMilestone] = useState(0);
  const streak = liveStreak(state);
  useEffect(() => () => { Speech.stop(); }, []);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2600);
    return () => clearTimeout(timer);
  }, [done]);

  // add n chants, rolling over into a new mala at 108
  const add = (n: number) => {
    if (n <= 0) return;
    const full = state.count + n >= BEADS;
    Vibration.vibrate(full ? [0, 120, 80, 220] : 12);
    if (full) setDone(true);
    // a new day of the streak: celebrate 3, 7, 11, 21, 51 and 108 days
    const next = addChants(state, n, BEADS);
    if (next.streak > liveStreak(state) && MILESTONES.includes(next.streak)) setMilestone(next.streak);
    setState((s) => addChants(s, n, BEADS));
    Animated.sequence([
      Animated.timing(pulse, { toValue: 0.96, duration: 60, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 110, useNativeDriver: true }),
    ]).start();
  };
  const tap = () => add(1);

  // ---- voice counting ----
  const [mic, setMic] = useState(false); // the user wants the mic on
  const [heard, setHeard] = useState('');
  const [micErr, setMicErr] = useState('');
  const micOn = useRef(false);
  const counted = useRef(0); // chants already added from the phrase being heard now
  const startRec = () => {
    counted.current = 0;
    ExpoSpeechRecognitionModule.start({ lang: 'hi-IN', interimResults: true, continuous: true, androidIntentOptions: { EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 4000 } });
  };
  const stopMic = () => {
    micOn.current = false;
    setMic(false);
    ExpoSpeechRecognitionModule.abort();
  };
  const startMic = async () => {
    setMicErr('');
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!p.granted) { setMicErr('माइक की अनुमति नहीं मिली। फ़ोन की Settings में PanditJii AI को माइक दें।'); return; }
    Speech.stop();
    setSpeaking(false);
    micOn.current = true;
    setMic(true);
    setHeard('');
    startRec();
  };
  useSpeechRecognitionEvent('result', (e) => {
    const text = e.results[0]?.transcript ?? '';
    setHeard(text);
    const n = countChants(text, mantra.id);
    if (n > counted.current) { add(n - counted.current); counted.current = n; }
  });
  useSpeechRecognitionEvent('end', () => {
    if (micOn.current) startRec(); // keep listening until the user stops
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (e.error === 'no-speech' || e.error === 'aborted' || e.error === 'speech-timeout') return; // 'end' restarts
    micOn.current = false;
    setMic(false);
    setMicErr(e.error === 'not-allowed' ? 'माइक की अनुमति नहीं मिली।' : e.error === 'network' ? 'इंटरनेट नहीं मिला। आवाज़ पहचानने के लिए इंटरनेट चाहिए।' : 'आवाज़ सुनने में दिक्कत हुई। फिर से दबाएँ।');
  });
  useEffect(() => () => { micOn.current = false; ExpoSpeechRecognitionModule.abort(); }, []);

  const pick = (id: string) => {
    if (id === state.mantra) return;
    if (micOn.current) stopMic();
    Speech.stop();
    setSpeaking(false);
    setState((s) => ({ ...s, mantra: id, count: 0, malas: 0 }));
  };
  const listen = () => {
    if (speaking) { Speech.stop(); setSpeaking(false); return; }
    if (micOn.current) stopMic(); // so Pandit ji's voice is not counted as a chant
    setSpeaking(true);
    Speech.speak(mantra.text, { language: 'hi-IN', rate: 0.8, onDone: () => setSpeaking(false), onStopped: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t('वापस')} hitSlop={10} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('जाप माला')}</Text>
          <Text style={styles.sub}>{streak > 0 ? `🔥 ${t('{n} दिन लगातार जाप', { n: streak })}` : t('हर मनका एक जाप · 108 जाप = एक माला')}</Text>
        </View>
        <View style={styles.todayChip}>
          <Text style={styles.todayNum}>{state.today}</Text>
          <Text style={styles.todayLabel}>{t('आज के जाप')}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ flexGrow: 0 }}>
        {MANTRAS.map((m) => {
          const on = m.id === mantra.id;
          return (
            <Pressable key={m.id} onPress={() => pick(m.id)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, on && { backgroundColor: m.tint, borderColor: m.tint }]}>
              <Text style={[styles.chipText, on && { color: '#FFFFFF' }]}>{t(m.name)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.mantra}>{mantra.text}</Text>

      {milestone > 0 && (
        <Pressable onPress={() => setMilestone(0)} accessibilityRole="button" accessibilityLabel={t('बधाई संदेश बंद करें')} style={styles.cheer}>
          <Text style={styles.cheerBig}>🎉 {t('{n} दिन लगातार जाप!', { n: milestone })}</Text>
          <Text style={styles.cheerSmall}>{t('बहुत सुंदर। कल भी जाप करके इसे आगे बढ़ाएँ। (बंद करने के लिए छुएँ)')}</Text>
        </Pressable>
      )}

      <View style={styles.center}>
        <Pressable onPress={tap} accessibilityRole="button" accessibilityLabel={t('जाप गिनें. {n} में से 108', { n: state.count })} accessibilityHint={t('हर जाप पर एक बार दबाएँ')}>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <Mala count={state.count} tint={mantra.tint} />
            <View style={styles.inner} pointerEvents="none">
              <Text style={styles.om}>ॐ</Text>
              <Text style={styles.count}>{state.count}</Text>
              <Text style={styles.of}>/ 108</Text>
              <Text style={styles.malas}>{t('माला पूरी: {n}', { n: state.malas })}</Text>
            </View>
          </Animated.View>
        </Pressable>
        <Text style={styles.hint}>{done ? `🙏 ${t('एक माला पूरी हुई')}` : mic ? t('सुन रहे हैं… मंत्र बोलते रहें') : t('हर जाप पर माला को छुएँ, या बोलकर गिनें')}</Text>
      </View>

      <View style={styles.voice}>
        <Pressable onPress={mic ? stopMic : startMic} accessibilityRole="button" accessibilityLabel={mic ? t('सुनना बंद करें') : t('बोलकर गिनें')} style={({ pressed }) => [styles.micBtn, mic && styles.micOn, pressed && { opacity: 0.85 }]}>
          <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 11a7 7 0 0 0 14 0 M12 18v3" stroke={mic ? '#FFFFFF' : '#FFE8A3'} strokeWidth="2" fill="none" strokeLinecap="round" /></Svg>
          <Text style={[styles.micText, mic && { color: '#FFFFFF' }]}>{mic ? `■ ${t('सुनना बंद करें')}` : t('बोलकर गिनें')}</Text>
        </Pressable>
        {mic && heard !== '' && <Text style={styles.heard} numberOfLines={2}>{t('सुना: {text}', { text: heard })}</Text>}
        {micErr !== '' && <Text style={styles.micErr}>{t(micErr)}</Text>}
      </View>

      <View style={styles.actions}>
        <Pressable onPress={listen} accessibilityRole="button" style={styles.listen}>
          <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6" stroke="#3B1510" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" /></Svg>
          <Text style={styles.listenText}>{speaking ? t('रोकें') : t('मंत्र सुनें')}</Text>
        </Pressable>
        <Pressable onPress={() => setState((s) => ({ ...s, count: 0 }))} accessibilityRole="button" style={styles.reset}>
          <Text style={styles.resetText}>↺ {t('इस माला को फिर से')}</Text>
        </Pressable>
      </View>
      <Text style={styles.note}>{t('नमूना मंत्र पाठ · धार्मिक टीम से जाँच बाकी')}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#2A0E12' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 26, color: '#FFFFFF', marginTop: -3 },
  title: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: '#FFE8A3' },
  sub: { fontSize: 12.5, color: '#F3D9B5' },
  todayChip: { alignItems: 'center', backgroundColor: 'rgba(245,184,65,0.16)', borderColor: '#F5B841', borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
  todayNum: { fontSize: 18, fontWeight: '800', color: '#F5B841' },
  todayLabel: { fontSize: 10.5, color: '#F3D9B5' },
  chips: { gap: 8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#7A4A35', backgroundColor: 'rgba(255,255,255,0.06)' },
  chipText: { fontSize: 15, fontWeight: '700', color: '#F3D9B5' },
  mantra: { fontSize: 19, lineHeight: 30, fontWeight: '700', color: '#FFE8A3', textAlign: 'center', paddingHorizontal: 20, marginTop: 14, minHeight: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  inner: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  om: { fontSize: 30, color: '#F5B841', marginBottom: -4 },
  count: { fontSize: 64, fontWeight: '800', color: '#FFFFFF', lineHeight: 72 },
  of: { fontSize: 16, color: '#F3D9B5', marginTop: -6 },
  malas: { fontSize: 13.5, fontWeight: '700', color: '#F5B841', marginTop: 6 },
  hint: { fontSize: 14, color: '#F3D9B5' },
  cheer: { marginHorizontal: 16, marginTop: 10, borderRadius: 16, padding: 12, backgroundColor: '#F5B841', alignItems: 'center', gap: 2 },
  cheerBig: { fontSize: 18, fontWeight: '800', color: '#3B1510' },
  cheerSmall: { fontSize: 12.5, color: '#5A2A1E', textAlign: 'center' },
  voice: { paddingHorizontal: 16, paddingBottom: 10, gap: 6, alignItems: 'center' },
  micBtn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', borderRadius: 16, paddingVertical: 13, borderWidth: 1.5, borderColor: '#F5B841', backgroundColor: 'rgba(245,184,65,0.12)' },
  micOn: { backgroundColor: '#C92A2A', borderColor: '#C92A2A' },
  micText: { fontSize: 15.5, fontWeight: '800', color: '#FFE8A3' },
  heard: { fontSize: 13, color: '#F3D9B5', textAlign: 'center' },
  micErr: { fontSize: 13, color: '#FFA8A8', textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  listen: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5B841', borderRadius: 16, paddingVertical: 14 },
  listenText: { fontSize: 15.5, fontWeight: '800', color: '#3B1510' },
  reset: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1, borderColor: '#7A4A35', paddingVertical: 14 },
  resetText: { fontSize: 14.5, fontWeight: '700', color: '#F3D9B5' },
  note: { fontSize: 11, color: '#A8877A', textAlign: 'center', paddingTop: 8, paddingBottom: 6 },
});
