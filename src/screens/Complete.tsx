import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { BigButton } from '../components/ui';
import { useT } from '../i18n';

type Props = { name: string; pujaName: string; stageCount: number; onHome: () => void };

export default function Complete({ name, pujaName, stageCount, onHome }: Props) {
  const t = useT();
  const [rating, setRating] = useState(0);
  const [remind, setRemind] = useState(false);

  return (
    <SafeAreaView style={styles.root}>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}>
        <View style={styles.badge}><Text style={{ fontSize: 56, fontWeight: '700', color: '#9A3412' }}>✓</Text></View>
        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white }}>{t('पूजा संपन्न हुई')}</Text>
        <Text style={styles.bless}>{t('{name}, आपने बहुत श्रद्धा से पूजा की। भगवान आपके परिवार को सुख और शांति दें।', { name })}</Text>
      </View>
      <View style={styles.summary}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.white }}>{t('आज आपने किया')}</Text>
        <Text style={{ fontSize: 15, color: colors.white }}>· {t(pujaName)}</Text>
        <Text style={{ fontSize: 15, color: colors.white }}>· {t('{n} में से {n} चरण पूरे', { n: stageCount })}</Text>
      </View>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 18 }}>
        <Text style={{ fontSize: 15, color: '#FFEDD5' }}>{t('पंडित जी के साथ पूजा कैसी लगी?')}</Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setRating(n)} accessibilityRole="button" accessibilityLabel={t('{n} स्टार', { n })} style={styles.star}>
              <Text style={{ fontSize: 32, color: n <= rating ? colors.goldLight : 'rgba(253,230,138,0.45)' }}>★</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <BigButton
        label={remind ? t('रिमाइंडर लग गया: अगली पूर्णिमा [तारीख]') : t('अगली पूर्णिमा पर याद दिलाएँ')}
        onPress={() => setRemind(!remind)}
        bg={colors.white}
        fg="#9A3412"
        style={{ marginTop: 18 }}
      />
      <View style={{ flex: 1 }} />
      <BigButton label={t('होम पर जाएँ')} onPress={onHome} bg={colors.maroon} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.buy, paddingHorizontal: 24, paddingBottom: 16 },
  badge: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.goldLight, alignItems: 'center', justifyContent: 'center' },
  bless: { fontSize: 17, lineHeight: 26, color: '#FFEDD5', textAlign: 'center' },
  summary: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 18, padding: 16, gap: 8, marginTop: 20 },
  star: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
