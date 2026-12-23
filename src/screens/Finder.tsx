import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SITUATIONS } from '../data';
import { colors } from '../theme';
import PujaIcon, { type PujaIconId } from '../components/PujaIcon';
import { BackButton, BigButton, MicIcon } from '../components/ui';
import { useT } from '../i18n';

type Props = { onBack: () => void; onSamagri: (name: string, icon: PujaIconId) => void };

export default function Finder({ onBack, onSamagri }: Props) {
  const t = useT();
  const [picked, setPicked] = useState<string | null>(null);
  const result = SITUATIONS.find((s) => s.id === picked);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <BackButton onPress={onBack} />
        <View style={{ gap: 6 }}>
          <Text style={styles.h2}>{t('पूजा खोजें')}</Text>
          <Text style={{ fontSize: 16, color: colors.finderSoft }}>{t('बताइए, आपकी क्या स्थिति है?')}</Text>
        </View>
        <View style={styles.voice}>
          <View style={styles.micCircle}><MicIcon color={colors.finder} size={18} /></View>
          <Text style={{ flex: 1, fontSize: 15, color: colors.finderSoft }}>{t('"पंडित जी, हमने नई दुकान खोली है"')}</Text>
        </View>
        <View style={styles.chips}>
          {SITUATIONS.map((s) => {
            const on = s.id === picked;
            return (
              <Pressable
                key={s.id}
                onPress={() => setPicked(s.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.chip, { backgroundColor: on ? colors.white : 'rgba(255,255,255,0.14)' }]}
              >
                <Text style={{ fontSize: 15, fontWeight: '600', color: on ? colors.finder : colors.white }}>{t(s.label)}</Text>
              </Pressable>
            );
          })}
        </View>
        {result ? (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <PujaIcon id={result.icon} size={64} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.finderAccent }}>{t('पंडित जी का सुझाव')}</Text>
                <Text style={{ fontSize: 22, fontWeight: '700', color: colors.ink }}>{t(result.puja)}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 15, lineHeight: 23, color: '#44403C' }}>{result.why}</Text>
            <Text style={{ fontSize: 13, color: colors.muted }}>{t('स्रोत: [ग्रंथ, अध्याय] · टीम द्वारा जाँचा गया')}</Text>
            <BigButton label={t('सामग्री सूची देखें')} onPress={() => onSamagri(result.puja, result.icon)} style={{ marginTop: 6 }} />
          </View>
        ) : (
          <Text style={{ fontSize: 15, color: '#C4B5FD' }}>{t('ऊपर कोई स्थिति चुनें, या बोलकर बताइए।')}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.finder },
  h2: { fontSize: 26, fontWeight: '700', color: colors.white },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 12 },
  micCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#A78BFA', alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999 },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 18, gap: 10 },
});
