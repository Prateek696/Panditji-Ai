import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';
import { useT } from '../i18n';

export type Tab = 'home' | 'ask' | 'pujas' | 'mine' | 'profile';

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'होम' },
  { id: 'ask', label: 'AI पंडित जी' },
  { id: 'pujas', label: 'पूजाएँ' },
  { id: 'mine', label: 'मेरी पूजाएँ' },
  { id: 'profile', label: 'प्रोफ़ाइल' },
];

function Icon({ id, color }: { id: Tab; color: string }) {
  const p = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {id === 'home' && <Path d="M3 11 L12 4 L21 11 M5 10 V20 H19 V10 M10 20 V14 H14 V20" {...p} />}
      {id === 'ask' && (
        // chat bubble with a sparkle
        <>
          <Path d="M4 5 H16 A2 2 0 0 1 18 7 V14 A2 2 0 0 1 16 16 H9 L5 19 V16 H4 A2 2 0 0 1 2 14 V7 A2 2 0 0 1 4 5 Z" {...p} />
          <Path d="M20 2 L20.7 3.8 L22.5 4.5 L20.7 5.2 L20 7 L19.3 5.2 L17.5 4.5 L19.3 3.8 Z" {...p} strokeWidth={1.4} />
          <Path d="M6.5 10.5 H13.5" {...p} />
        </>
      )}
      {id === 'pujas' && (
        // diya
        <>
          <Path d="M12 3 C14.5 6 15 7.5 15 9 C15 10.7 13.7 12 12 12 C10.3 12 9 10.7 9 9 C9 7.5 9.5 6 12 3 Z" {...p} />
          <Path d="M3 14 H21 C20 18 16.5 20 12 20 C7.5 20 4 18 3 14 Z" {...p} />
        </>
      )}
      {id === 'mine' && (
        <>
          <Rect x={4} y={4} width={16} height={17} rx={2} {...p} />
          <Path d="M8 2 V6 M16 2 V6 M4 9 H20 M8 14 L11 17 L16 12" {...p} />
        </>
      )}
      {id === 'profile' && (
        <>
          <Circle cx={12} cy={8} r={4} {...p} />
          <Path d="M4 21 C4 16.6 7.6 14 12 14 C16.4 14 20 16.6 20 21" {...p} />
        </>
      )}
    </Svg>
  );
}

// The bar at the bottom of Home, AI Pandit ji chat, Pujas, My Pujas and Profile.
export default function BottomNav({ active, onTab }: { active: Tab; onTab: (t: Tab) => void }) {
  const tr = useT();
  return (
    <SafeAreaView edges={['bottom']} style={styles.nav}>
      {TABS.map((t) => {
        const on = t.id === active;
        const c = on ? '#C2410C' : colors.muted;
        return (
          <Pressable
            key={t.id}
            onPress={() => onTab(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tr(t.label)}
            style={[styles.item, on && styles.itemOn]}
          >
            <Icon id={t.id} color={c} />
            <Text style={{ fontSize: 12, color: c, fontWeight: on ? '700' : '400' }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}>{tr(t.label)}</Text>
            {on && <Text style={styles.dot} />}
          </Pressable>
        );
      })}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line },
  item: { flex: 1, alignItems: 'center', gap: 2, minHeight: 52, justifyContent: 'center', borderRadius: 16, marginHorizontal: 3, marginBottom: 4 },
  itemOn: { backgroundColor: '#FFEDD5' },
  dot: { width: 18, height: 3, borderRadius: 2, backgroundColor: '#C2410C', marginTop: 1 },
});
