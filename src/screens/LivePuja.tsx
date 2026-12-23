import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import type { Aarti } from '../aarti';
import { ITEMS, fillStageText, type Stage } from '../pujaVidhi';
import { colors } from '../theme';
import { BackButton, BigButton, MicIcon } from '../components/ui';
import PanditJi, { type PanditLook } from '../components/PanditJi';
import { useT } from '../i18n';

type Mic = 'idle' | 'listening' | 'done';
type Props = { stages: Stage[]; pujaName: string; userName: string; gotra: string; startStep: number; voiceOn: boolean; onStep?: (step: number) => void; onBack: () => void; onDone: () => void };

// The photo is the same for every puja; PanditJi still takes a look.
const LOOK: PanditLook = { kurta: '#FDE68A', kurtaShade: '#F59E0B', shawl: '#F59E0B', border: '#B91C1C', tilak: 'red', mala: 'rudraksha', item: 'kalash', glow: '#FCD34D' };

const MIC_TEXT: Record<Mic, string> = {
  idle: 'बोलने के लिए टैप करें',
  listening: 'सुन रहा है… बोलिए',
  done: 'बहुत सुंदर! अब आगे बढ़ते हैं',
};

export default function LivePuja({ stages, pujaName, userName, gotra, startStep, voiceOn, onStep, onBack, onDone }: Props) {
  const t = useT();
  const [step, setStep] = useState(startStep);
  const [talking, setTalking] = useState(false);
  const [muted, setMuted] = useState(!voiceOn);
  const { width } = useWindowDimensions();
  const big = Math.min(width - 40, 340); // Pandit ji fills the width
  const [mic, setMic] = useState<Mic>('idle');
  const [paused, setPaused] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  const s = stages[Math.min(step, stages.length - 1)];
  const last = step >= stages.length - 1;
  const items = [...new Set(s.items)];

  // Tell the app where the user is, so My Pujas can resume here.
  useEffect(() => { onStep?.(step); }, [step, onStep]);

  // Android back during a puja pauses it (place is saved) instead of leaving.
  // While the pause sheet is open, the sheet's own back handling closes it.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Speech.stop();
      setPaused(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (mic !== 'listening') return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => { loop.stop(); pulse.setValue(0); };
  }, [mic, pulse]);

  // Pandit ji says each step aloud: its name, what to do, and the mantra to repeat with him.
  const say = (i: number, mute: boolean, opening = '') => {
    Speech.stop();
    if (mute) return;
    const st = stages[Math.min(i, stages.length - 1)];
    const parts = [opening, `चरण ${i + 1}, ${st.name}।`, fillStageText(st.do, userName, gotra)];
    if (st.mantra && st.repeat) parts.push(`अब मेरे साथ बोलिए। ${st.mantra.split('\n')[0]}`);
    if (st.aarti?.length) parts.push('अब मिलकर आरती करते हैं।');
    Speech.speak(parts.filter(Boolean).join(' '), {
      language: 'hi-IN', rate: 0.9, pitch: 0.9,
      onStart: () => setTalking(true),
      onDone: () => setTalking(false),
      onStopped: () => setTalking(false),
      onError: () => setTalking(false),
    });
  };

  // When the screen opens, Pandit ji starts the puja (or picks up where it stopped).
  useEffect(() => {
    say(startStep, !voiceOn, startStep > 0 ? `नमस्ते ${userName}! चलिए, वहीं से आगे बढ़ते हैं।` : `नमस्ते ${userName}! मैं आपका AI पंडित जी हूँ। चलिए, पूजा शुरू करते हैं।`);
    return () => { Speech.stop(); };
    // run once when the screen opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => {
    if (last) { Speech.stop(); onDone(); }
    else { setStep(step + 1); setMic('idle'); say(step + 1, muted); }
  };
  const pause = () => { Speech.stop(); setPaused(true); };
  const resume = () => { setPaused(false); say(step, muted); };
  const toggleMute = () => { const m = !muted; setMuted(m); say(step, m); };
  const leave = () => { Speech.stop(); onBack(); };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <BackButton onPress={leave} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.gold }}>{t(pujaName)} · {t('चरण {a} / {b}', { a: step + 1, b: stages.length })}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={toggleMute} accessibilityRole="button" accessibilityLabel={t(muted ? 'पंडित जी की आवाज़ चालू करें' : 'पंडित जी की आवाज़ बंद करें')} style={styles.pause}>
            <Text style={{ fontSize: 14, color: colors.white }}>{muted ? '🔇' : '🔊'}</Text>
          </Pressable>
          <Pressable onPress={pause} accessibilityRole="button" style={styles.pause}>
            <Text style={{ fontSize: 14, color: colors.white }}>{t('रुकिए')}</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.bars}>
        {stages.map((_, i) => (
          <View key={i} style={[styles.bar, { backgroundColor: i <= step ? colors.gold : 'rgba(255,255,255,0.2)' }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 14, paddingVertical: 16 }}>
        <PanditJi look={LOOK} talking={talking} size={big} />
        <View style={styles.bubble} accessibilityLiveRegion="polite">
          <Text style={styles.bubbleWho}>{t('पंडित जी · चरण {n}', { n: step + 1 })}</Text>
          <Text style={{ fontSize: 22, fontWeight: '700', color: colors.white }}>{s.name}</Text>
          <Text style={styles.say}>{fillStageText(s.do, userName, gotra)}</Text>
          {!muted && (
            <Pressable onPress={() => say(step, false)} accessibilityRole="button" style={styles.again}>
              <Text style={styles.againText}>{talking ? `🔊 ${t('पंडित जी बोल रहे हैं…')}` : `↻ ${t('दोबारा सुनें')}`}</Text>
            </Pressable>
          )}
        </View>
        {items.length > 0 && (
          <View style={styles.items}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.gold }}>{t('इस चरण की सामग्री')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
              {items.map((id) => (
                <Text key={id} style={styles.itemChip}>{ITEMS[id].name.split(' (')[0]}</Text>
              ))}
            </View>
          </View>
        )}
        {s.aarti?.map((a) => <AartiCard key={a.title} a={a} />)}
        {s.mantra && (
          <View style={styles.mantra}>
            <Text style={{ fontSize: 24, fontWeight: '700', color: colors.goldLight, textAlign: 'center' }}>{s.mantra}</Text>
            <Text style={{ fontSize: 14, color: colors.creamText, textAlign: 'center' }}>{s.roman}</Text>
            <Text style={{ fontSize: 11, color: colors.gold, textAlign: 'center' }}>{t('नमूना · असली पाठ verified DB से आएगा')}</Text>
          </View>
        )}
      </ScrollView>

      {s.repeat && (
        <View style={{ alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <View style={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              style={[
                styles.ring,
                { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.4] }) }] },
              ]}
            />
            <Pressable
              onPress={() => setMic(mic === 'idle' ? 'listening' : 'done')}
              accessibilityRole="button"
              accessibilityLabel={t('बोलें')}
              style={[styles.micBtn, { backgroundColor: mic === 'done' ? '#86EFAC' : mic === 'listening' ? colors.goldLight : colors.gold }]}
            >
              <MicIcon size={30} />
            </Pressable>
          </View>
          <Text style={{ fontSize: 15, color: colors.goldLight }}>{t(MIC_TEXT[mic])}</Text>
        </View>
      )}
      <BigButton label={t(last ? 'पूजा पूरी करें' : 'अगला चरण')} onPress={next} bg={colors.gold} fg={colors.deepMaroon} />

      <Modal visible={paused} transparent animationType="fade" onRequestClose={resume}>
        <View style={styles.pauseScreen}>
          <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white }}>{t('पूजा रुकी है')}</Text>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.creamText, textAlign: 'center' }}>{t('आराम से आइए। आप जहाँ रुके थे, वहीं से शुरू करेंगे।')}</Text>
          <BigButton label={t('पंडित जी, चलिए')} onPress={resume} bg={colors.gold} fg={colors.deepMaroon} style={{ paddingHorizontal: 28 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// The words of the aarti, refrain after every verse, with a listen button (Hindi voice).
function AartiCard({ a }: { a: Aarti }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { Speech.stop(); }, []);
  const toggle = () => {
    if (playing) { Speech.stop(); setPlaying(false); return; }
    const text = [a.refrain, ...a.verses.flatMap((v) => [v, a.refrain])].join('\n').replace(/[॥।]/g, '।');
    Speech.stop();
    setPlaying(true);
    Speech.speak(text, { language: 'hi-IN', rate: 0.85, onDone: () => setPlaying(false), onStopped: () => setPlaying(false), onError: () => setPlaying(false) });
  };
  return (
    <View style={styles.aarti}>
      <Text style={styles.aartiTitle}>🪔 {a.title}</Text>
      <Pressable onPress={toggle} accessibilityRole="button" style={styles.listen}>
        <Text style={styles.listenText}>{playing ? `■ ${t('रोकें')}` : `🔊 ${t('पंडित जी के साथ गाएँ')}`}</Text>
      </Pressable>
      <Text style={styles.refrain}>{a.refrain}</Text>
      {a.verses.map((v, i) => (
        <View key={i} style={{ gap: 4, alignSelf: 'stretch' }}>
          <Text style={styles.verse}>{v}</Text>
          <Text style={styles.refrainSmall}>{a.refrain.split('\n')[0]} …</Text>
        </View>
      ))}
      <Text style={{ fontSize: 11, color: colors.gold, textAlign: 'center' }}>{t('नमूना पाठ · धार्मिक टीम से जाँच बाकी')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  aarti: { alignSelf: 'stretch', borderWidth: 2, borderColor: colors.gold, borderRadius: 18, padding: 16, gap: 12, alignItems: 'center', backgroundColor: 'rgba(245,184,61,0.1)' },
  aartiTitle: { fontSize: 20, fontWeight: '700', color: colors.goldLight, textAlign: 'center' },
  listen: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.gold },
  listenText: { fontSize: 14, fontWeight: '700', color: colors.deepMaroon },
  refrain: { fontSize: 18, lineHeight: 30, fontWeight: '700', color: colors.goldLight, textAlign: 'center' },
  verse: { fontSize: 17, lineHeight: 28, color: colors.white, textAlign: 'center' },
  refrainSmall: { fontSize: 13, color: colors.gold, textAlign: 'center' },
  root: { flex: 1, backgroundColor: colors.deepMaroon, paddingHorizontal: 20, paddingBottom: 16 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  pause: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)' },
  bars: { flexDirection: 'row', gap: 3, marginTop: 14 },
  bar: { flex: 1, height: 6, borderRadius: 3 },
  items: { alignSelf: 'stretch', gap: 8, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 12 },
  itemChip: { fontSize: 13, color: colors.creamText, borderWidth: 1, borderColor: 'rgba(245,184,61,0.5)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  say: { fontSize: 17, lineHeight: 26, color: colors.creamText },
  bubble: { alignSelf: 'stretch', backgroundColor: '#5A1630', borderRadius: 18, borderTopLeftRadius: 6, padding: 16, gap: 6, borderWidth: 1, borderColor: 'rgba(245,184,61,0.35)' },
  bubbleWho: { fontSize: 12, fontWeight: '700', color: colors.gold },
  again: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(245,184,61,0.18)' },
  againText: { fontSize: 13, fontWeight: '700', color: colors.goldLight },
  mantra: { alignSelf: 'stretch', borderWidth: 2, borderColor: colors.gold, borderRadius: 18, padding: 16, gap: 6, backgroundColor: 'rgba(245,184,61,0.1)' },
  ring: { position: 'absolute', width: 76, height: 76, borderRadius: 38, backgroundColor: colors.gold },
  micBtn: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  pauseScreen: { flex: 1, backgroundColor: 'rgba(30,6,8,0.95)', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 30 },
});
