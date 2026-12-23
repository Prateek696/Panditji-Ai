import { useEffect, useMemo, useState } from 'react';
import { LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import { DEFAULT_GOTRA, GOTRAS, type GotraChoice } from '../data';
import { colors } from '../theme';
import { BackButton, BigButton } from '../components/ui';
import PanditJi, { type PanditLook } from '../components/PanditJi';
import { useT } from '../i18n';

type Props = { name: string; gotra: GotraChoice | null; voice: boolean; onGotra: (g: GotraChoice) => void; onNext: () => void; onBack: () => void };

const LOOK: PanditLook = { kurta: '#FDE68A', kurtaShade: '#F59E0B', shawl: '#F59E0B', border: '#B91C1C', tilak: 'vaishnav', mala: 'tulsi', item: 'kalash', glow: '#FCD34D' };

// Right after sign-in Pandit ji asks for the gotra (used in the sankalp).
// Pick from the list, search, type your own, "don't know" (Kashyap by tradition), or skip.
export default function Greet({ name, gotra, voice, onGotra, onNext, onBack }: Props) {
  const t = useT();
  const [query, setQuery] = useState('');
  const [talking, setTalking] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!voice) return; // Profile: Pandit ji's voice is off
    Speech.speak(`नमस्ते ${name}। संकल्प के लिए आपका गोत्र क्या है?`, {
      language: 'hi-IN', rate: 0.9, pitch: 0.9,
      onStart: () => setTalking(true),
      onDone: () => setTalking(false), onStopped: () => setTalking(false), onError: () => setTalking(false),
    });
    return () => { Speech.stop(); };
  }, [name, voice]);

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () => (q ? GOTRAS.filter((g) => g.hi.includes(q) || g.en.toLowerCase().includes(q)) : GOTRAS),
    [q],
  );
  const exact = GOTRAS.some((g) => g.hi === query.trim() || g.en.toLowerCase() === q);

  const anim = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  const toggle = () => { anim(); setOpen(!open); };
  const pick = (g: GotraChoice) => { Speech.stop(); onGotra(g); };
  const pickFromList = (g: GotraChoice) => { pick(g); anim(); setOpen(false); setQuery(''); };
  const skip = () => { Speech.stop(); onGotra({ name: null, how: 'skipped' }); onNext(); };
  const next = () => { Speech.stop(); onNext(); };

  const chosen = gotra && gotra.how !== 'skipped' ? gotra : null;
  const dontKnow = chosen?.how === 'default';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.topRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <BackButton onPress={onBack} />
          <Text style={styles.step}>{t('आपकी जानकारी')}</Text>
        </View>
        <Pressable onPress={skip} accessibilityRole="button" accessibilityLabel={t('गोत्र छोड़ें, आगे बढ़ें')} style={styles.skip}>
          <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>{t('छोड़ें · Skip')}</Text>
        </Pressable>
      </View>

      <View style={styles.head}>
        <PanditJi look={LOOK} talking={talking} size={118} />
        <View style={styles.bubble}>
          <Text style={styles.hello}>{t('नमस्ते {name}', { name })}</Text>
          <Text style={styles.ask}>{t('संकल्प के लिए आपका गोत्र क्या है?')}</Text>
        </View>
      </View>

      {/* gotra drop-down: tap to open, search inside, pick one */}
      <View style={[styles.drop, open && styles.dropOpen]}>
        <Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={chosen && !dontKnow ? t('गोत्र: {g}. बदलने के लिए टैप करें', { g: chosen.name ?? '' }) : t('गोत्र चुनें')} style={styles.dropHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.dropLabel}>{t('आपका गोत्र')}</Text>
            <Text style={[styles.dropValue, !(chosen && !dontKnow) && { color: 'rgba(255,228,199,0.6)' }]}>
              {chosen && !dontKnow ? `${chosen.name}` : t('गोत्र चुनें · Choose gotra')}
            </Text>
          </View>
          <Text style={[styles.chev, open && { transform: [{ rotate: '180deg' }] }]}>⌄</Text>
        </Pressable>
        {open && (
          <View style={styles.dropBody}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('गोत्र खोजें या लिखें · Search')}
              placeholderTextColor="rgba(255,228,199,0.6)"
              style={styles.search}
              accessibilityLabel={t('गोत्र खोजें')}
            />
            <ScrollView style={{ maxHeight: 300 }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
              {q !== '' && !exact && (
                <Pressable onPress={() => pickFromList({ name: query.trim(), how: 'own' })} accessibilityRole="button" style={[styles.row, styles.ownRow]}>
                  <Text style={styles.rowHi}>{t('“{g}” मेरा गोत्र है', { g: query.trim() })}</Text>
                  <Text style={styles.rowAdd}>{t('+ जोड़ें')}</Text>
                </Pressable>
              )}
              {list.map((g) => {
                const on = chosen?.how === 'list' && chosen.name === g.hi;
                return (
                  <Pressable
                    key={g.en}
                    onPress={() => pickFromList({ name: g.hi, how: 'list' })}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={[styles.rowHi, on && { color: colors.deepMaroon }]}>{g.hi}</Text>
                    <Text style={[styles.rowEn, on && { color: colors.deepMaroon }]}>{g.en}</Text>
                    <View style={{ flex: 1 }} />
                    {on && <Text style={styles.tick}>✓</Text>}
                  </Pressable>
                );
              })}
              {list.length === 0 && q === '' && <Text style={styles.rowEn}>{t('कोई गोत्र नहीं मिला')}</Text>}
            </ScrollView>
          </View>
        )}
      </View>

      <Pressable
        onPress={() => { pick({ name: DEFAULT_GOTRA, how: 'default' }); anim(); setOpen(false); }}
        accessibilityRole="button"
        accessibilityState={{ selected: dontKnow }}
        style={[styles.dontKnow, dontKnow && { backgroundColor: colors.gold }]}
      >
        <Text style={[styles.dkTitle, dontKnow && { color: colors.deepMaroon }]}>{dontKnow ? '✓ ' : ''}{t('मुझे गोत्र नहीं पता')}</Text>
        <Text style={[styles.dkSub, dontKnow && { color: colors.deepMaroon }]}>
          {t('शास्त्रों के अनुसार गोत्र न पता हो तो {g} गोत्र लिया जाता है। पंडित जी यही लेंगे।', { g: DEFAULT_GOTRA })}
        </Text>
      </Pressable>

      <View style={{ flex: 1 }} />
      <Text style={styles.note}>
        {chosen ? t(dontKnow ? 'चुना: {g} गोत्र (गोत्र न पता होने पर)' : 'चुना: {g} गोत्र', { g: chosen.name ?? '' }) : t('बाद में प्रोफ़ाइल में बदल सकते हैं')}
      </Text>
      <BigButton
        label={chosen ? t('आगे बढ़ें') : t('गोत्र चुनें या छोड़ें')}
        onPress={chosen ? next : skip}
        bg={chosen ? colors.gold : 'rgba(255,255,255,0.16)'}
        fg={chosen ? colors.deepMaroon : colors.white}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#5C0F14', paddingHorizontal: 20, paddingBottom: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  step: { color: colors.creamText, fontSize: 14 },
  skip: { paddingHorizontal: 16, minHeight: 40, justifyContent: 'center', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  bubble: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 18, borderTopLeftRadius: 6, padding: 14, gap: 4 },
  hello: { fontSize: 20, fontWeight: '700', color: colors.white },
  ask: { fontSize: 16, lineHeight: 24, color: colors.creamText },
  drop: { marginTop: 14, borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(255,228,199,0.3)', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  dropOpen: { borderColor: colors.gold },
  dropHead: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, minHeight: 64 },
  dropLabel: { fontSize: 12, fontWeight: '700', color: colors.gold },
  dropValue: { fontSize: 18, fontWeight: '700', color: colors.white, marginTop: 2 },
  chev: { fontSize: 24, color: colors.gold, marginTop: -10 },
  dropBody: { borderTopWidth: 1, borderTopColor: 'rgba(255,228,199,0.2)', padding: 10, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 12, borderRadius: 10 },
  rowOn: { backgroundColor: colors.gold },
  ownRow: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.gold, justifyContent: 'space-between' },
  rowHi: { fontSize: 16, fontWeight: '600', color: colors.white },
  rowEn: { fontSize: 13, color: 'rgba(255,228,199,0.7)' },
  rowAdd: { fontSize: 13, fontWeight: '700', color: colors.gold },
  tick: { fontSize: 17, fontWeight: '800', color: colors.deepMaroon },
  search: {
    minHeight: 46, borderRadius: 14, paddingHorizontal: 16, fontSize: 16, color: colors.white,
    backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,228,199,0.3)',
  },
  dontKnow: { marginTop: 10, borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: colors.gold, gap: 4 },
  dkTitle: { fontSize: 16, fontWeight: '700', color: colors.gold },
  dkSub: { fontSize: 13, lineHeight: 19, color: colors.creamText },
  note: { textAlign: 'center', color: colors.creamText, fontSize: 13, marginBottom: 8 },
});
