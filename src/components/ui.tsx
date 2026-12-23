import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '../theme';
import { useT } from '../i18n';

// Placeholder for the 3D Pandit ji until the real avatar exists.
export function PanditAvatar({ size = 120 }: { size?: number }) {
  const t = useT();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.gold,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: size / 14,
        borderColor: 'rgba(245,184,61,0.35)',
      }}
      accessibilityLabel={t('पंडित जी')}
    >
      <Text style={{ fontSize: size * 0.38, fontWeight: '700', color: colors.maroon }}>{t('पं')}</Text>
    </View>
  );
}

export function MicIcon({ color = colors.deepMaroon, size = 20 }: { color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }} accessible={false}>
      <View style={{ width: size * 0.4, height: size * 0.6, borderRadius: size * 0.2, backgroundColor: color }} />
      <View style={{ width: size * 0.08, height: size * 0.25, backgroundColor: color }} />
      <View style={{ width: size * 0.45, height: size * 0.08, borderRadius: 2, backgroundColor: color }} />
    </View>
  );
}

export function BigButton({
  label,
  onPress,
  bg = colors.buy,
  fg = colors.white,
  style,
}: {
  label: string;
  onPress: () => void;
  bg?: string;
  fg?: string;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.big, { backgroundColor: bg, opacity: pressed ? 0.85 : 1 }, style]}
    >
      <Text style={[styles.bigText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function BackButton({ onPress, dark = true }: { onPress: () => void; dark?: boolean }) {
  const t = useT();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('वापस')}
      hitSlop={8}
      style={[styles.back, { backgroundColor: dark ? 'rgba(255,255,255,0.14)' : '#DCFCE7' }]}
    >
      <Text style={{ fontSize: 26, lineHeight: 28, color: dark ? colors.white : colors.samagri }}>‹</Text>
    </Pressable>
  );
}

// Light round back button for the cream pages (सभी पूजाएँ, मेरी पूजाएँ, प्रोफ़ाइल, AI पंडित जी).
export function PageBack({ onPress, label = 'वापस' }: { onPress: () => void; label?: string }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={t(label)} hitSlop={10} style={styles.page}>
      <Text style={styles.pageText}>‹</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFEDD5', alignItems: 'center', justifyContent: 'center' },
  pageText: { fontSize: 30, lineHeight: 32, color: colors.maroon, fontWeight: '600', marginTop: -3 },
  big: { paddingVertical: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', minHeight: 54 },
  bigText: { fontSize: 17, fontWeight: '700' },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
