import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import PanditJi from '../components/PanditJi';
import { BackButton, BigButton } from '../components/ui';
import type { PujaIntro } from '../pujaIntro';
import { colors } from '../theme';
import { useT } from '../i18n';

type Props = {
  intro: PujaIntro;
  pujaName: string;
  userName: string;
  voiceOn: boolean; // Profile setting; off starts the intro muted (subtitles only)
  onBack: () => void;
  onStart: () => void; // samagri is already ready: start the puja
};

// Pandit ji walks in dressed for this puja, greets the user by name in Hindi,
// and explains the puja and its steps. Subtitles always show, so it works without sound.
export default function PanditIntro({ intro, pujaName, userName, voiceOn, onBack, onStart }: Props) {
  const t = useT();
  const lines = intro.lines.map((l) => l.replace('{name}', userName));
  const [line, setLine] = useState(-1); // -1: Pandit ji still walking in
  const [talking, setTalking] = useState(false);
  const [muted, setMuted] = useState(!voiceOn);
  const [noHindiVoice, setNoHindiVoice] = useState(false);
  const run = useRef(0); // bumps to cancel a running sequence
  const voice = useRef<string | undefined>(undefined);
  const enter = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  const finished = line >= lines.length;
  const stepsLine = lines.length - 2; // the line that lists the steps

  // Say lines[i], then the next ones. Muted: show each line for a moment instead.
  const sayFrom = (i: number, mute: boolean) => {
    const token = ++run.current;
    const step = (k: number) => {
      if (token !== run.current) return;
      setLine(k);
      if (k >= lines.length) { setTalking(false); return; }
      if (mute) {
        setTalking(false);
        setTimeout(() => step(k + 1), 1800 + lines[k].length * 40);
        return;
      }
      setTalking(true);
      Speech.speak(lines[k], {
        language: 'hi-IN',
        voice: voice.current,
        rate: 0.9,
        pitch: 0.9,
        onDone: () => step(k + 1),
        onError: () => { setTalking(false); setTimeout(() => step(k + 1), 1800); },
      });
    };
    step(i);
  };

  useEffect(() => {
    let alive = true;
    Speech.getAvailableVoicesAsync()
      .then((vs) => {
        const hi = vs.find((v) => v.language?.toLowerCase().startsWith('hi'));
        voice.current = hi?.identifier;
        if (alive && !hi) setNoHindiVoice(true);
      })
      .catch(() => {})
      .finally(() => {
        // walk in, then start speaking
        Animated.timing(enter, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => {
          if (alive) sayFrom(0, !voiceOn);
        });
      });
    return () => {
      alive = false;
      run.current++;
      Speech.stop();
    };
    // run once when the screen opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    Speech.stop();
    sayFrom(Math.max(0, Math.min(line, lines.length - 1)), m);
  };
  const replay = () => { Speech.stop(); sayFrom(0, muted); };
  const goStart = () => { run.current++; Speech.stop(); onStart(); };
  const goBack = () => { run.current++; Speech.stop(); onBack(); };

  const bubble = line < 0 ? t('पंडित जी आ रहे हैं…') : lines[Math.min(line, lines.length - 1)];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: '#FFF8EE' }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackButton onPress={goBack} dark={false} />
        <Text style={styles.title} numberOfLines={1}>{t(pujaName)}</Text>
        <Pressable onPress={toggleMute} accessibilityRole="button" style={styles.pill}>
          <Text style={styles.pillText}>{t(muted ? 'आवाज़ चालू करें' : 'आवाज़ बंद')}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, gap: 14 }}>
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: enter,
            transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }],
          }}
        >
          <PanditJi look={intro.look} talking={talking} size={Math.min(width - 40, 340)} />
        </Animated.View>

        <View style={styles.bubble} accessibilityLiveRegion="polite">
          <Text style={styles.bubbleText}>{bubble}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <Text style={styles.small}>{line >= 0 ? `${Math.min(line + 1, lines.length)} / ${lines.length}` : ''}</Text>
            {finished && (
              <Pressable onPress={replay} accessibilityRole="button" style={styles.replay}>
                <Text style={styles.replayText}>{t('दोबारा सुनें')}</Text>
              </Pressable>
            )}
          </View>
        </View>
        {noHindiVoice && !muted && (
          <Text style={styles.note}>{t('इस फ़ोन में हिंदी आवाज़ नहीं मिली, पंडित जी की बात ऊपर लिखी है।')}</Text>
        )}

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.cardTitle}>{t('इस पूजा में क्या होगा')}</Text>
            <Text style={styles.chip}>{t(intro.duration)}</Text>
          </View>
          <Text style={styles.about}>{intro.about}</Text>
          {intro.steps.map((s, i) => {
            const lit = line >= stepsLine;
            return (
              <View key={s} style={styles.stepRow}>
                <View style={[styles.stepNum, { backgroundColor: lit ? intro.look.shawl : '#F3E8D8' }]}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: lit ? colors.white : colors.maroon }}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{s}</Text>
              </View>
            );
          })}
          <Text style={styles.small}>{t('नमूना विधि · धार्मिक टीम द्वारा जाँच बाकी')}</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <BigButton label={t('पंडित जी के साथ पूजा शुरू करें')} onPress={goStart} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.maroon },
  pill: { backgroundColor: colors.white, borderRadius: 18, paddingHorizontal: 12, minHeight: 36, justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.maroon },
  bubble: { backgroundColor: '#5A1630', borderRadius: 18, borderTopLeftRadius: 6, padding: 16 },
  bubbleText: { fontSize: 18, lineHeight: 28, color: colors.white, fontWeight: '600' },
  small: { fontSize: 12, color: '#78716C' },
  replay: { backgroundColor: colors.gold, borderRadius: 16, paddingHorizontal: 14, minHeight: 34, justifyContent: 'center' },
  replayText: { fontSize: 13, fontWeight: '700', color: colors.deepMaroon },
  note: { fontSize: 13, color: '#9A3412', textAlign: 'center' },
  card: { backgroundColor: colors.white, borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.line },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.maroon },
  chip: { fontSize: 12, fontWeight: '600', color: colors.todayText, backgroundColor: colors.today, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' },
  about: { fontSize: 15, lineHeight: 23, color: '#44403C' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 15, color: colors.ink },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
});
