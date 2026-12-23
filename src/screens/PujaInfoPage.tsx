import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { GRAHAS, type PujaInfo } from '../grahaPuja';
import { useT } from '../i18n';

// A colourful page for a puja that is listed in the app but has no full vidhi yet.
// Sections: what it is, its key facts (devta, day, flower...), the grahas (graha pujas) (each in its own colour), when to do it, the short way,
// the mantra with a listen button, a "did you know", and a way to ask Pandit ji.
// The samagri list is not shown here: it comes with the full vidhi, complete, or not at all.

type Props = { info: PujaInfo; category: string; onBack: () => void; onAsk: () => void };

function Hero({ info, category, onBack }: { info: PujaInfo; category: string; onBack: () => void }) {
  const t = useT();
  return (
    <View style={styles.hero}>
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={info.colour} />
            <Stop offset="1" stopColor="#2A0E12" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#g)" />
        <Circle cx="88%" cy="18%" r="70" fill="#FFFFFF" opacity={0.08} />
        <Circle cx="96%" cy="70%" r="44" fill="#FFFFFF" opacity={0.06} />
        <Circle cx="8%" cy="92%" r="36" fill="#FFFFFF" opacity={0.05} />
      </Svg>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t('वापस')} hitSlop={10} style={styles.back}>
        <Text style={styles.backText}>‹</Text>
      </Pressable>
      <Text style={styles.cat}>{t(category)}</Text>
      <Text style={styles.title}>{t(info.name)}</Text>
      <Text style={styles.tagline}>{info.tagline}</Text>
      {info.symbol && !info.grahas?.length && (
        <View style={styles.bigSymbol}><Text style={{ fontSize: 34 }}>{info.symbol}</Text></View>
      )}
      <View style={styles.symbols}>
        {(info.grahas ?? []).map((g) => (
          <View key={g} style={[styles.symbol, { backgroundColor: GRAHAS[g].hex }]}>
            <Text style={{ color: GRAHAS[g].ink, fontSize: 15, fontWeight: '700' }}>{GRAHAS[g].symbol}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Section({ icon, title, colour, children }: { icon: string; title: string; colour: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={[styles.sectionIcon, { backgroundColor: colour + '22' }]}><Text style={{ fontSize: 17 }}>{icon}</Text></View>
        <Text style={[styles.sectionTitle, { color: colour }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function PujaInfoPage({ info, category, onBack, onAsk }: Props) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { Speech.stop(); }, []);
  const listen = () => {
    if (playing) { Speech.stop(); setPlaying(false); return; }
    setPlaying(true);
    Speech.speak(info.mantra.text, { language: 'hi-IN', rate: 0.8, onDone: () => setPlaying(false), onStopped: () => setPlaying(false), onError: () => setPlaying(false) });
  };
  const grahas = info.grahas ?? [];
  const many = grahas.length > 1;
  const c = info.colour;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Hero info={info} category={category} onBack={onBack} />

        <View style={styles.body}>
          <Section icon="📿" title={t('यह पूजा क्या है')} colour={c}>
            <Text style={styles.text}>{info.what}</Text>
          </Section>

          {info.facts && info.facts.length > 0 && (
            <Section icon="🌺" title={t('मुख्य बातें')} colour={c}>
              <View style={styles.factGrid}>
                {info.facts.map((f) => (
                  <View key={f.label} style={[styles.fact, { backgroundColor: c + '12', borderColor: c + '40' }]}>
                    <Text style={[styles.factLabel, { color: c }]}>{f.label}</Text>
                    <Text style={styles.factValue}>{f.value}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {grahas.length > 0 && <Section icon="🪐" title={many ? t('{n} ग्रह · हर ग्रह का रंग, दिन और दान', { n: grahas.length }) : t('ग्रह की जानकारी')} colour={c}>
            <View style={styles.grahaGrid}>
              {grahas.map((g) => {
                const x = GRAHAS[g];
                return (
                  <View key={g} style={[styles.graha, many ? { width: '31.5%' } : { width: '100%', flexDirection: 'row', gap: 12 }, { backgroundColor: x.hex }]}>
                    <Text style={[styles.grahaSym, { color: x.ink }]}>{x.symbol}</Text>
                    <View style={many ? { alignItems: 'center' } : { flex: 1, gap: 2 }}>
                      <Text style={[styles.grahaName, { color: x.ink }]}>{x.name}</Text>
                      <Text style={[styles.grahaSmall, { color: x.ink }]}>{x.day}</Text>
                      {!many && <Text style={[styles.grahaSmall, { color: x.ink }]}>{t('रंग')}: {x.colour} · {t('देवता')}: {x.devta}</Text>}
                      {!many && <Text style={[styles.grahaSmall, { color: x.ink }]}>{t('दान')}: {x.daan}</Text>}
                    </View>
                  </View>
                );
              })}
            </View>
            {many && <Text style={styles.hint}>{t('हर ग्रह का अपना रंग और दिन होता है। पूजा में उसी रंग का अनाज और वस्त्र रखा जाता है।')}</Text>}
          </Section>}

          <Section icon="📅" title={t('कब करें')} colour={c}>
            {info.when.map((w) => (
              <View key={w} style={styles.whenRow}>
                <View style={[styles.whenDot, { backgroundColor: c }]} />
                <Text style={styles.text}>{w}</Text>
              </View>
            ))}
          </Section>

          <Section icon="🪔" title={t('पूजा कैसे होती है (संक्षेप में)')} colour={c}>
            {info.steps.map((s, i) => (
              <View key={s} style={styles.stepRow}>
                <View style={[styles.stepNum, { backgroundColor: c }]}><Text style={styles.stepNumText}>{i + 1}</Text></View>
                <Text style={[styles.text, { flex: 1 }]}>{s}</Text>
              </View>
            ))}
            <Text style={styles.hint}>{t('पूरी विधि और हर चरण की पूरी सामग्री सूची जल्द आ रही है।')}</Text>
          </Section>

          <View style={[styles.mantraBox, { borderColor: '#E2A93B' }]}>
            <Text style={styles.mantraLabel}>🕉 {t('मुख्य मंत्र')}</Text>
            <Text style={styles.mantra}>{info.mantra.text}</Text>
            <Text style={styles.mantraNote}>{info.mantra.note}</Text>
            <Pressable onPress={listen} accessibilityRole="button" style={styles.listen}>
              <Text style={styles.listenText}>{playing ? `■ ${t('रोकें')}` : `🔊 ${t('पंडित जी से सुनें')}`}</Text>
            </Pressable>
          </View>

          <View style={[styles.tip, { backgroundColor: c + '14', borderColor: c + '55' }]}>
            <Text style={[styles.tipHead, { color: c }]}>✨ {t('क्या आप जानते हैं?')}</Text>
            <Text style={styles.text}>{info.tip}</Text>
          </View>

          <Pressable onPress={onAsk} accessibilityRole="button" style={({ pressed }) => [styles.ask, { backgroundColor: c }, pressed && { opacity: 0.85 }]}>
            <Text style={styles.askText}>{t('इस पूजा के बारे में पंडित जी से पूछिए →')}</Text>
          </Pressable>
          <Text style={styles.note}>{t('नमूना जानकारी · धार्मिक टीम से जाँच बाकी। यह परंपरा की जानकारी है, किसी फल की गारंटी नहीं।')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF8EE' },
  hero: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 22, overflow: 'hidden', gap: 4, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  backText: { fontSize: 26, color: '#FFFFFF', marginTop: -3 },
  cat: { fontSize: 12.5, fontWeight: '700', color: '#FFE8A3', letterSpacing: 0.3 },
  title: { fontFamily: 'serif', fontSize: 27, fontWeight: '700', color: '#FFFFFF' },
  tagline: { fontSize: 14.5, color: 'rgba(255,255,255,0.88)' },
  symbols: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  symbol: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)' },
  bigSymbol: { position: 'absolute', right: 18, top: 16, width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center' },
  factGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  fact: { width: '48.5%', borderRadius: 12, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 10, gap: 2 },
  factLabel: { fontSize: 12, fontWeight: '800' },
  factValue: { fontSize: 14, lineHeight: 20, color: '#3B2F28', fontWeight: '600' },
  body: { padding: 16, gap: 14 },
  section: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, gap: 10, borderWidth: 1, borderColor: '#F0DFC8', shadowColor: '#7A1F1F', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontFamily: 'serif', fontSize: 17.5, fontWeight: '700', flex: 1 },
  text: { fontSize: 14.5, lineHeight: 23, color: '#3B2F28' },
  hint: { fontSize: 12.5, lineHeight: 19, color: '#8A6A4F' },
  grahaGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  graha: { borderRadius: 14, paddingVertical: 10, paddingHorizontal: 10, alignItems: 'center' },
  grahaSym: { fontSize: 24, fontWeight: '700' },
  grahaName: { fontSize: 15, fontWeight: '800' },
  grahaSmall: { fontSize: 11.5, opacity: 0.92 },
  whenRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  whenDot: { width: 8, height: 8, borderRadius: 4, marginTop: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  mantraBox: { backgroundColor: '#3B1510', borderRadius: 18, padding: 16, gap: 8, alignItems: 'center', borderWidth: 2 },
  mantraLabel: { fontSize: 13, fontWeight: '700', color: '#F5B841' },
  mantra: { fontSize: 19, lineHeight: 31, fontWeight: '700', color: '#FFE8A3', textAlign: 'center' },
  mantraNote: { fontSize: 12.5, color: '#F3D9B5', textAlign: 'center' },
  listen: { marginTop: 4, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: '#F5B841' },
  listenText: { fontSize: 14, fontWeight: '700', color: '#3B1510' },
  tip: { borderRadius: 18, padding: 14, gap: 6, borderWidth: 1 },
  tipHead: { fontSize: 15, fontWeight: '800' },
  ask: { borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  askText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  note: { fontSize: 11.5, lineHeight: 17, color: '#8A6A4F', textAlign: 'center' },
});
