import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TodayCard from '../components/TodayCard';
import type { PujaIconId } from '../components/PujaIcon';
import { BackButton } from '../components/ui';
import { panchangFor } from '../panchang';
import { specialsFor } from '../todaySpecial';
import { colors } from '../theme';
import { useT } from '../i18n';

type Props = { onBack: () => void; onPuja: (id: PujaIconId) => void };

// Opened from the corner box on Home: every special of today and the panchang, in sections.
export default function Today({ onBack, onPuja }: Props) {
  const t = useT();
  const today = useMemo(() => { const p = panchangFor(new Date()); return { p, specials: specialsFor(p) }; }, []);
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackButton onPress={onBack} dark={false} />
        <Text style={styles.title}>{t('आज का दिन')}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 6 }}>
        <TodayCard p={today.p} specials={today.specials} onPuja={onPuja} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 },
  title: { fontSize: 22, fontWeight: '700', color: colors.maroon },
});
