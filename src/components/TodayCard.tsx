import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hhmm, whenText, type Panchang } from '../panchang';
import type { Special } from '../todaySpecial';
import type { PujaIconId } from './PujaIcon';
import { PUJA_NAMES } from '../data';
import { colors } from '../theme';
import { useLang, useT, type Vars } from '../i18n';

type T = (hi: string, vars?: Vars) => string;
// Panchang values (tithi, month, nakshatra…) are Hindi words; show each in the chosen language.
const pv = (t: T, s: string) => (s.startsWith('अधिक ') ? `${t('अधिक')} ${t(s.slice(5))}` : t(s));
// "21 दिसंबर 2026": translate word by word (numbers stay as they are).
const dateT = (t: T, s: string) => s.split(' ').map((w) => t(w)).join(' ');
// whenText gives "4:12 PM तक" or "कल 6:05 AM तक".
const whenT = (t: T, s: string) => {
  const m = s.match(/^(कल )?(.*) तक$/);
  if (!m) return s;
  return m[1] ? t('कल {time} तक', { time: m[2] }) : t('{time} तक', { time: m[2] });
};
// Special titles like "सोमवार · भगवान शिव का दिन": translate each part.
const titleT = (t: T, s: string) => s.split(' · ').map((x) => t(x)).join(' · ');

const KIND: Record<Special['kind'], { label: string; bg: string; fg: string }> = {
  festival: { label: 'त्योहार', bg: '#FEE2E2', fg: '#B91C1C' },
  vrat: { label: 'व्रत', bg: '#EDE9FE', fg: '#5B21B6' },
  tithi: { label: 'तिथि', bg: '#FEF3C7', fg: '#92400E' },
  sankranti: { label: 'संक्रांति', bg: '#FFEDD5', fg: '#C2410C' },
  vaar: { label: 'वार', bg: '#DCFCE7', fg: '#166534' },
};

// The small "today at a glance" box in the Home header's corner. Tap it to open all sections.
export function PanchangCorner({ p, specials, onPress }: { p: Panchang; specials: Special[]; onPress: () => void }) {
  const t = useT();
  const lang = useLang();
  const day = p.dateText.split(' ')[0];
  const vaarShort = lang === 'en' ? t(p.vaar).slice(0, 3) : p.vaar.replace('वार', '');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('आज {date}, {vaar}, {paksha} {tithi}। {n} विशेष। पूरा देखने के लिए टैप करें', { date: dateT(t, p.dateText), vaar: t(p.vaar), paksha: t(p.paksha), tithi: t(p.tithi), n: specials.length })}
      style={({ pressed }) => [styles.corner, pressed && { opacity: 0.8 }]}
    >
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.cDay}>{day}</Text>
        <Text style={styles.cVaar}>{vaarShort}</Text>
      </View>
      <View style={{ gap: 1 }}>
        <Text style={styles.cTithi}>{t(p.paksha)} {t(p.tithi)}</Text>
        <Text style={styles.cMore}>{t('{n} विशेष ▸', { n: specials.length })}</Text>
      </View>
    </Pressable>
  );
}

type Props = { p: Panchang; specials: Special[]; onPuja: (id: PujaIconId) => void };

// "What is today special for": every special of the day, what it is for, what people do,
// a fitting puja, and the full basics of the day.
export default function TodayCard({ p, specials, onPuja }: Props) {
  const t = useT();
  const lang = useLang();
  // Sections: the first special starts open, the rest closed; tap a header to open or close it.
  const [open, setOpen] = useState<Record<string, boolean>>(() => ({ [specials[0]?.title ?? '']: true, panchang: true }));
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const basics: [string, string, boolean?][] = [
    ['तिथि', `${t(p.paksha)} ${t(p.tithi)} · ${whenT(t, whenText(p.tithiEnds, p.sunrise))}`],
    ['मास', t('{month} ({paksha} पक्ष)', { month: pv(t, p.month), paksha: t(p.paksha) })],
    ['वार', t(p.vaar)],
    ['नक्षत्र', `${t(p.nakshatra)} · ${whenT(t, whenText(p.nakshatraEnds, p.sunrise))}`],
    ['योग', t(p.yoga)],
    ['करण', t(p.karana)],
    ['चंद्र राशि', t(p.moonRashi)],
    ['सूर्य राशि', t(p.sunRashi)],
    ['सूर्योदय', hhmm(p.sunrise)],
    ['सूर्यास्त', hhmm(p.sunset)],
    ['राहु काल', `${hhmm(p.rahuKaal[0])} – ${hhmm(p.rahuKaal[1])}`, true],
    ['अभिजीत मुहूर्त', p.abhijit ? `${hhmm(p.abhijit[0])} – ${hhmm(p.abhijit[1])}` : t('आज नहीं (बुधवार)')],
  ];

  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{t('आज का दिन विशेष है')}</Text>
          <Text style={styles.date}>{t(p.vaar)}, {dateT(t, p.dateText)}</Text>
          <Text style={styles.hindu}>{pv(t, p.month)} {t(p.paksha)} {t(p.tithi)}</Text>
        </View>
        <Text style={styles.count}>{t('{n} विशेष', { n: specials.length })}</Text>
      </View>

      <Text style={styles.secHead}>{t('आज के विशेष')}</Text>
      {specials.map((s, i) => {
        const k = KIND[s.kind];
        const isOpen = !!open[s.title];
        return (
          <View key={s.title} style={[styles.section, i === 0 && styles.sectionMain]}>
            <Pressable
              onPress={() => toggle(s.title)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              style={styles.secBar}
            >
              <Text style={styles.secNum}>{i + 1}</Text>
              <Text style={[styles.tag, { backgroundColor: k.bg, color: k.fg }]}>{t(k.label)}</Text>
              <Text style={styles.sTitle} numberOfLines={2}>{titleT(t, s.title)}</Text>
              <Text style={styles.chev}>{isOpen ? '▲' : '▼'}</Text>
            </Pressable>
            {isOpen && (
              <View style={styles.secBody}>
                <Text style={styles.label}>{t('किसलिए')}</Text>
                <Text style={styles.why}>{s.why}</Text>
                <Text style={styles.label}>{t('क्या करें')}</Text>
                {s.todo.map((item) => (
                  <Text key={item} style={styles.todo}>• {item}</Text>
                ))}
                {s.puja && (
                  <Pressable onPress={() => onPuja(s.puja!)} accessibilityRole="button" style={styles.pujaBtn}>
                    <Text style={styles.pujaBtnText}>{t('पंडित जी के साथ {puja} करें →', { puja: t(PUJA_NAMES[s.puja]) })}</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        );
      })}

      <View style={[styles.section, styles.basics]}>
        <Pressable onPress={() => toggle('panchang')} accessibilityRole="button" accessibilityState={{ expanded: !!open.panchang }} style={styles.secBar}>
          <Text style={styles.bTitle}>{t('आज का पंचांग')}</Text>
          <Text style={[styles.chev, { color: colors.todayText }]}>{open.panchang ? '▲' : '▼'}</Text>
        </Pressable>
        {open.panchang && (
          <View style={[styles.secBody, { paddingTop: 0 }]}>
            <View style={styles.grid}>
              {basics.map(([k, v, warn]) => (
                <View key={k} style={styles.cell}>
                  <Text style={styles.bKey}>{t(k)}</Text>
                  <Text style={[styles.bVal, warn && { color: '#B91C1C' }]}>{v}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.note}>{t('{place} के लिए गणना · राहु काल में नया शुभ काम शुरू नहीं करते · धार्मिक टीम द्वारा जाँच बाकी', { place: lang === 'en' ? (p.place.en ?? p.place.name) : p.place.name })}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.today, borderRadius: 12, paddingVertical: 4, paddingHorizontal: 8, borderWidth: 1, borderColor: '#FCD34D', minHeight: 44 },
  cDay: { fontSize: 17, fontWeight: '800', color: colors.maroon, lineHeight: 20 },
  cVaar: { fontSize: 9, color: colors.todayText },
  cTithi: { fontSize: 11, fontWeight: '700', color: colors.todayText },
  cMore: { fontSize: 10.5, fontWeight: '700', color: '#C2410C' },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 12, borderWidth: 1.5, borderColor: '#FCD34D' },
  kicker: { fontSize: 13, fontWeight: '700', color: '#C2410C' },
  date: { fontSize: 18, fontWeight: '700', color: colors.maroon, marginTop: 2 },
  hindu: { fontSize: 14, color: colors.todayText },
  count: { fontSize: 12, fontWeight: '700', color: colors.white, backgroundColor: colors.buy, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
  secHead: { fontSize: 13, fontWeight: '700', color: colors.muted, marginBottom: -4 },
  section: { borderRadius: 14, backgroundColor: '#FFFBF5', borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  sectionMain: { backgroundColor: '#FFF7ED', borderColor: '#FDBA74' },
  secBar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingHorizontal: 12, paddingVertical: 8 },
  secNum: { width: 22, height: 22, borderRadius: 11, textAlign: 'center', lineHeight: 22, fontSize: 12, fontWeight: '700', color: colors.white, backgroundColor: colors.maroon, overflow: 'hidden' },
  secBody: { paddingHorizontal: 12, paddingBottom: 12, gap: 3, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 10 },
  chev: { fontSize: 12, color: '#C2410C', paddingLeft: 4 },
  label: { fontSize: 12, fontWeight: '700', color: '#C2410C', marginTop: 4 },
  tag: { fontSize: 11, fontWeight: '700', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' },
  sTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.ink },
  why: { fontSize: 14, lineHeight: 21, color: '#44403C' },
  todo: { fontSize: 13.5, lineHeight: 20, color: colors.muted },
  pujaBtn: { alignSelf: 'flex-start', marginTop: 8, backgroundColor: colors.buy, borderRadius: 999, paddingHorizontal: 14, minHeight: 38, justifyContent: 'center' },
  pujaBtnText: { fontSize: 13.5, fontWeight: '700', color: colors.white },
  basics: { backgroundColor: colors.today, borderColor: '#FCD34D' },
  bTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.todayText },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  cell: { width: '50%', paddingRight: 6 },
  bKey: { fontSize: 11.5, color: '#A16207' },
  bVal: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
  note: { fontSize: 11, color: '#A16207' },
});
