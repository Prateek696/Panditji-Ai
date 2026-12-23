import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '../components/ui';
import type { PujaIconId } from '../components/PujaIcon';
import { PUJA_NAMES } from '../data';
import { birthStars, CITIES, STATES, stateOf, type IndiaState, type Place } from '../panchang';
import { JYOTISH_NOTE, readingFor, type Level } from '../jyotish';
import { colors } from '../theme';
import { useT } from '../i18n';

// Birth details the user gives. Kept by the app while it is open; stays on the phone.
export type Birth = { d: number; m: number; y: number; h: number | null; min: number | null; place: Place };


const LEVEL: Record<Level, { bg: string; fg: string; icon: string }> = {
  good: { bg: '#DCFCE7', fg: '#166534', icon: '☀' },
  ok: { bg: '#FEF3C7', fg: '#92400E', icon: '◐' },
  care: { bg: '#EDE9FE', fg: '#5B21B6', icon: '☾' },
};

type Props = { name: string; birth: Birth | null; onSave: (b: Birth) => void; onBack: () => void; onPuja: (id: PujaIconId) => void };

export default function Bhavishya({ name, birth, onSave, onBack, onPuja }: Props) {
  const t = useT();
  const [editing, setEditing] = useState(!birth);
  const [d, setD] = useState(birth ? String(birth.d) : '');
  const [m, setM] = useState(birth ? String(birth.m) : '');
  const [y, setY] = useState(birth ? String(birth.y) : '');
  const [hh, setHh] = useState(birth?.h != null ? String(((birth.h + 11) % 12) + 1) : '');
  const [mm, setMm] = useState(birth?.min != null ? String(birth.min).padStart(2, '0') : '');
  const [pm, setPm] = useState(birth?.h != null ? birth.h >= 12 : false);
  const [noTime, setNoTime] = useState(birth ? birth.h === null : false);
  const [place, setPlace] = useState<Place>(birth?.place ?? CITIES[0]);
  const [err, setErr] = useState('');
  // Birth place: state first, then a city in it.
  const [state, setState] = useState<IndiaState>(() => stateOf(birth?.place ?? CITIES[0]));
  const [sheet, setSheet] = useState<'state' | 'city' | null>(null);
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const match = (hi: string, en: string) => !query || hi.includes(q.trim()) || en.toLowerCase().includes(query);
  const pickState = (st: IndiaState) => { setState(st); setPlace(st.cities[0]); setSheet('city'); setQ(''); };

  const reading = useMemo(
    () => (birth ? readingFor(birthStars(birth.y, birth.m, birth.d, birth.h, birth.min, birth.place)) : null),
    [birth],
  );

  const submit = () => {
    const dn = +d, mn = +m, yn = +y;
    const real = new Date(Date.UTC(yn, mn - 1, dn));
    if (!dn || !mn || !yn || yn < 1900 || real.getUTCDate() !== dn || real.getUTCMonth() !== mn - 1 || real > new Date()) {
      setErr('जन्म तिथि सही लिखें, जैसे 15 / 08 / 1990');
      return;
    }
    let h: number | null = null, min: number | null = null;
    if (!noTime) {
      const hn = +hh, mi = mm === '' ? 0 : +mm;
      if (!hn || hn > 12 || mi > 59 || isNaN(mi)) { setErr('जन्म समय सही लिखें, जैसे 10 : 30, या "समय पता नहीं" चुनें'); return; }
      h = (hn % 12) + (pm ? 12 : 0);
      min = mi;
    }
    setErr('');
    onSave({ d: dn, m: mn, y: yn, h, min, place });
    setEditing(false);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackButton onPress={onBack} dark={false} />
        <Text style={styles.h1}>{t('मेरा भविष्य')}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 4, gap: 14 }} keyboardShouldPersistTaps="handled">
        {editing ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('{name}, अपना जन्म विवरण बताइए', { name })}</Text>
            <Text style={styles.small}>{t('राशि, नक्षत्र और लग्न जन्म तिथि, समय और स्थान से निकलते हैं। आपकी जानकारी फ़ोन पर ही रहती है।')}</Text>

            <Text style={styles.label}>{t('जन्म तिथि')}</Text>
            <View style={styles.row}>
              <Num v={d} set={setD} ph={t('दिन')} w={70} max={2} /><Text style={styles.sep}>/</Text>
              <Num v={m} set={setM} ph={t('महीना')} w={80} max={2} /><Text style={styles.sep}>/</Text>
              <Num v={y} set={setY} ph={t('साल')} w={96} max={4} />
            </View>

            <Text style={styles.label}>{t('जन्म समय')}</Text>
            {!noTime && (
              <View style={styles.row}>
                <Num v={hh} set={setHh} ph={t('घंटा')} w={70} max={2} /><Text style={styles.sep}>:</Text>
                <Num v={mm} set={setMm} ph={t('मिनट')} w={80} max={2} />
                {(['AM', 'PM'] as const).map((a) => {
                  const on = (a === 'PM') === pm;
                  return (
                    <Pressable key={a} onPress={() => setPm(a === 'PM')} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.ampm, on && styles.on]}>
                      <Text style={[styles.ampmText, on && { color: colors.white }]}>{a === 'AM' ? t('सुबह AM') : t('शाम PM')}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
            <Pressable onPress={() => setNoTime(!noTime)} accessibilityRole="checkbox" accessibilityState={{ checked: noTime }} style={styles.check}>
              <View style={[styles.box, noTime && styles.on]}>{noTime && <Text style={{ color: colors.white, fontWeight: '700' }}>✓</Text>}</View>
              <Text style={styles.checkText}>{t('समय पता नहीं (तब लग्न नहीं बताया जाएगा)')}</Text>
            </Pressable>

            <Text style={styles.label}>{t('जन्म स्थान')}</Text>
            <Text style={styles.subLabel}>{t('राज्य / केंद्र शासित प्रदेश')}</Text>
            <Pressable onPress={() => { setQ(''); setSheet('state'); }} accessibilityRole="button" accessibilityLabel={t('राज्य: {s}. बदलें', { s: state.name })} style={styles.drop}>
              <Text style={styles.dropText}>{state.name}</Text>
              <Text style={styles.dropArrow}>▾</Text>
            </Pressable>
            <Text style={styles.subLabel}>{t('शहर')}</Text>
            <Pressable onPress={() => { setQ(''); setSheet('city'); }} accessibilityRole="button" accessibilityLabel={t('शहर: {c}. बदलें', { c: place.name })} style={styles.drop}>
              <Text style={styles.dropText}>{place.name}</Text>
              <Text style={styles.dropArrow}>▾</Text>
            </Pressable>
            <Text style={styles.small}>{t('आपका शहर नहीं है? सबसे पास का शहर चुनें।')}</Text>

            {err !== '' && <Text style={styles.err}>{t(err)}</Text>}
            <Pressable onPress={submit} accessibilityRole="button" style={styles.cta}>
              <Text style={styles.ctaText}>{t('पंडित जी, बताइए')}</Text>
            </Pressable>
          </View>
        ) : reading && birth ? (
          <>
            <Text style={styles.note}>{JYOTISH_NOTE}</Text>

            <View style={[styles.card, { backgroundColor: LEVEL[reading.today.level].bg, borderColor: 'transparent' }]}>
              <Text style={[styles.kicker, { color: LEVEL[reading.today.level].fg }]}>{t('आज आपके लिए')}</Text>
              <Text style={[styles.big, { color: LEVEL[reading.today.level].fg }]}>{LEVEL[reading.today.level].icon} {reading.today.title}</Text>
              <Text style={styles.body}>{reading.today.moonText}</Text>
              <Text style={styles.body}>{reading.today.taraText}</Text>
              {reading.today.tips.map((tip) => <Text key={tip} style={styles.body}>• {tip}</Text>)}
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>{t('आपकी राशि (चंद्र राशि)')}</Text>
              <Text style={styles.big}>{reading.rashi}</Text>
              <Text style={styles.body}>{reading.rashiInfo.nature}</Text>
              <Text style={styles.body}><Text style={styles.b}>{t('ध्यान रखें: ')}</Text>{reading.rashiInfo.care}</Text>
              <View style={styles.grid}>
                <Cell k={t('राशि स्वामी')} v={reading.rashiInfo.lord} />
                <Cell k={t('इष्ट देव')} v={reading.rashiInfo.deity} />
                <Cell k={t('शुभ दिन')} v={reading.rashiInfo.day} />
                <Cell k={t('शुभ रंग')} v={reading.rashiInfo.color} />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>{t('जन्म नक्षत्र')}</Text>
              <Text style={styles.big}>{reading.nakshatra} · {t('चरण {n}', { n: reading.pada, context: 'pada' })}</Text>
              {!reading.nakshatraSure && <Text style={styles.warn}>{t('उस दिन नक्षत्र बदला था, सही नक्षत्र के लिए जन्म समय डालें।')}</Text>}
              <View style={styles.grid}>
                <Cell k={t('नक्षत्र स्वामी')} v={reading.nakLord} />
                <Cell k={t('नक्षत्र देवता')} v={reading.nakDeity} />
                <Cell k={t('नाम का पहला अक्षर')} v={reading.akshar} />
                <Cell k={t('सूर्य राशि')} v={reading.sunRashi} />
                <Cell k={t('लग्न')} v={reading.lagna ?? t('जन्म समय चाहिए')} />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>{t('उपाय')}</Text>
              <Text style={styles.mantra}>{reading.rashiInfo.mantra}</Text>
              <Text style={styles.body}>{t('{day} को {deity} की पूजा करें और यह मंत्र 11 या 108 बार बोलें।', { day: reading.rashiInfo.day, deity: reading.rashiInfo.deity })}</Text>
              <Pressable onPress={() => onPuja(reading.rashiInfo.puja)} accessibilityRole="button" style={styles.pujaBtn}>
                <Text style={styles.pujaText}>{t('पंडित जी के साथ {puja} करें →', { puja: PUJA_NAMES[reading.rashiInfo.puja] })}</Text>
              </Pressable>
            </View>

            <View style={styles.footRow}>
              <Text style={[styles.small, { flex: 1 }]}>
                {birth.d}/{birth.m}/{birth.y} · {birth.h === null ? t('समय नहीं') : `${((birth.h + 11) % 12) + 1}:${String(birth.min).padStart(2, '0')} ${birth.h >= 12 ? 'PM' : 'AM'}`} · {birth.place.name}
              </Text>
              <Pressable onPress={() => setEditing(true)} accessibilityRole="button" style={styles.edit}>
                <Text style={styles.editText}>{t('विवरण बदलें')}</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </ScrollView>
      <Modal visible={sheet !== null} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <View style={styles.dim}>
          <Pressable style={{ flex: 1 }} onPress={() => setSheet(null)} accessibilityLabel={t('बंद करें')} />
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <Text style={styles.sheetTitle}>{sheet === 'state' ? t('राज्य चुनें') : t('{s} में शहर चुनें', { s: state.name })}</Text>
            <TextInput value={q} onChangeText={setQ} placeholder={sheet === 'state' ? t('राज्य खोजें · Search state') : t('शहर खोजें · Search city')} placeholderTextColor="#A8A29E" style={styles.search} accessibilityLabel={t('खोजें')} />
            <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
              {sheet === 'state' && (['राज्य', 'केंद्र शासित प्रदेश'] as const).map((group) => {
                const list = STATES.filter((st) => st.ut === (group !== 'राज्य') && match(st.name, st.en));
                if (!list.length) return null;
                return (
                  <View key={group}>
                    <Text style={styles.group}>{t(group)} ({list.length})</Text>
                    {list.map((st) => {
                      const on = st.name === state.name;
                      return (
                        <Pressable key={st.name} onPress={() => pickState(st)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.opt, on && styles.optOn]}>
                          <Text style={[styles.optText, on && styles.optTextOn]}>{st.name}</Text>
                          <Text style={styles.optEn}>{st.en}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                );
              })}
              {sheet === 'city' && state.cities.filter((c) => match(c.name, c.en ?? '')).map((c) => {
                const on = c.name === place.name;
                return (
                  <Pressable key={c.name} onPress={() => { setPlace(c); setSheet(null); }} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.opt, on && styles.optOn]}>
                    <Text style={[styles.optText, on && styles.optTextOn]}>{c.name}</Text>
                    <Text style={styles.optEn}>{c.en}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {sheet === 'city' && (
              <Pressable onPress={() => { setQ(''); setSheet('state'); }} accessibilityRole="button" style={styles.back}>
                <Text style={styles.backText}>‹ {t('दूसरा राज्य चुनें')}</Text>
              </Pressable>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Number box, defined outside the screen so typing does not close the keyboard.
function Num({ v, set, ph, w, max }: { v: string; set: (s: string) => void; ph: string; w: number; max: number }) {
  return (
    <TextInput value={v} onChangeText={(t) => set(t.replace(/[^0-9]/g, '').slice(0, max))} placeholder={ph} placeholderTextColor="#A8A29E" keyboardType="number-pad" style={[styles.num, { width: w }]} accessibilityLabel={ph} />
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellK}>{k}</Text>
      <Text style={styles.cellV}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 },
  h1: { fontSize: 22, fontWeight: '700', color: colors.maroon },
  card: { backgroundColor: colors.white, borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.line },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.maroon },
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  num: { minHeight: 50, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, backgroundColor: '#FFFBF5', textAlign: 'center', fontSize: 18, color: colors.ink },
  sep: { fontSize: 20, color: colors.muted },
  ampm: { minHeight: 44, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, justifyContent: 'center' },
  ampmText: { fontSize: 13, fontWeight: '700', color: '#C2410C' },
  on: { backgroundColor: colors.buy, borderColor: colors.buy },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.buy, alignItems: 'center', justifyContent: 'center' },
  checkText: { flex: 1, fontSize: 14, color: colors.ink },
  subLabel: { fontSize: 13, color: colors.muted, marginTop: 2 },
  drop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, paddingHorizontal: 14 },
  dropText: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.ink },
  dropArrow: { fontSize: 18, color: '#C2410C' },
  dim: { flex: 1, backgroundColor: 'rgba(20,20,20,0.5)' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 10 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  search: { minHeight: 46, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 14, fontSize: 15, color: colors.ink },
  group: { fontSize: 13, fontWeight: '700', color: '#9A3412', marginTop: 10, marginBottom: 4 },
  opt: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 12, borderRadius: 10 },
  optOn: { backgroundColor: '#FFEDD5' },
  optText: { fontSize: 16, color: colors.ink, flexShrink: 1 },
  optTextOn: { fontWeight: '700', color: '#9A3412' },
  optEn: { fontSize: 12.5, color: colors.muted, marginLeft: 8, flexShrink: 1, textAlign: 'right' },
  back: { minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 15, fontWeight: '700', color: '#C2410C' },
  err: { fontSize: 14, color: '#B91C1C' },
  cta: { marginTop: 8, minHeight: 54, borderRadius: 16, backgroundColor: colors.buy, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontSize: 18, fontWeight: '700', color: colors.white },
  note: { fontSize: 12.5, lineHeight: 18, color: colors.muted, backgroundColor: '#F5F5F4', borderRadius: 10, padding: 10 },
  kicker: { fontSize: 13, fontWeight: '700', color: '#C2410C' },
  big: { fontSize: 22, fontWeight: '800', color: colors.maroon },
  body: { fontSize: 15, lineHeight: 23, color: '#44403C' },
  b: { fontWeight: '700' },
  warn: { fontSize: 13, color: '#9A3412' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginTop: 4 },
  cell: { width: '50%', paddingRight: 6 },
  cellK: { fontSize: 12, color: colors.muted },
  cellV: { fontSize: 15, fontWeight: '700', color: colors.ink },
  mantra: { fontSize: 20, fontWeight: '700', color: colors.maroon, backgroundColor: colors.today, borderRadius: 12, padding: 12, textAlign: 'center' },
  pujaBtn: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: colors.buy, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  pujaText: { fontSize: 14, fontWeight: '700', color: colors.white },
  footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  small: { fontSize: 12.5, lineHeight: 18, color: colors.muted },
  edit: { borderRadius: 999, borderWidth: 1.5, borderColor: colors.buy, paddingHorizontal: 12, minHeight: 38, justifyContent: 'center' },
  editText: { fontSize: 13.5, fontWeight: '700', color: '#C2410C' },
});
