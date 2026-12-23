import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Head } from './PujaRows';
import { upcomingFestivals, type Festival } from '../festivals';
import { useLang, useT, type Vars } from '../i18n';

// "आने वाले त्योहार": the next big festivals, each with its date and how many days are left.
// A card opens the festival's puja info page (or its full puja, or Pandit ji's chat).
const MONTHS = ['जन.', 'फ़र.', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग.', 'सित.', 'अक्टू.', 'नव.', 'दिस.'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TINTS = ['#9F1D2B', '#C2410C', '#7048E8', '#1C7ED6', '#2F9E44', '#C2255C'];

type T = (hi: string, vars?: Vars) => string;
const away = (t: T, d: number) => (d === 0 ? t('आज') : d === 1 ? t('कल') : d < 31 ? t('{n} दिन बाद', { n: d }) : Math.round(d / 30) === 1 ? t('1 महीने बाद') : t('{n} महीने बाद', { n: Math.round(d / 30) }));

export function FestivalRow({ onOpen, onAll }: { onOpen: (f: Festival) => void; onAll: () => void }) {
  const t = useT();
  const months = useLang() === 'en' ? MONTHS_EN : MONTHS;
  const list = useMemo(() => upcomingFestivals(6), []);
  if (list.length === 0) return null;
  return (
    <>
      <Head title={t('आने वाले त्योहार')} onAll={onAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {list.map((f, i) => {
          const [, m, d] = f.date.split('-').map(Number);
          const tint = TINTS[i % TINTS.length];
          const title = t(f.title.split(' · ')[0]);
          return (
            <Pressable key={f.date + f.title} onPress={() => onOpen(f)} accessibilityRole="button" accessibilityLabel={`${title}, ${d} ${months[m - 1]}, ${away(t, f.days)}`} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
              <View style={[styles.date, { backgroundColor: tint }]}>
                <Text style={styles.day}>{d}</Text>
                <Text style={styles.month}>{months[m - 1]}</Text>
              </View>
              <View style={styles.body}>
                <Text style={styles.title} numberOfLines={2}>{title}</Text>
                <View style={[styles.chip, { backgroundColor: tint + '18' }]}>
                  <Text style={[styles.chipText, { color: tint }]}>{away(t, f.days)}</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 10, paddingBottom: 8 },
  card: {
    width: 150, flexDirection: 'row', borderRadius: 16, backgroundColor: '#FBF3E6', overflow: 'hidden', borderWidth: 1, borderColor: '#EFE1CB',
    shadowColor: '#7A1F1F', shadowOpacity: 0.16, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  date: { width: 52, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  day: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', lineHeight: 28 },
  month: { fontSize: 12, fontWeight: '700', color: '#FFE8A3' },
  body: { flex: 1, padding: 9, gap: 6, justifyContent: 'space-between' },
  title: { fontSize: 14.5, lineHeight: 20, fontWeight: '700', color: '#6E1423' },
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  chipText: { fontSize: 12, fontWeight: '800' },
});
