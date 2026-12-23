import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import PujaIcon, { type PujaIconId } from '../components/PujaIcon';
import BottomNav, { type Tab } from '../components/BottomNav';
import { PUJA_NAMES } from '../data';
import { VIDHI } from '../pujaVidhi';
import { colors } from '../theme';
import { PageBack } from '../components/ui';
import { useT } from '../i18n';

export type Ongoing = { icon: PujaIconId; step: number }; // step: 0-based stage to resume at
export type DonePuja = { icon: PujaIconId; when: string };

type Props = {
  ongoing: Ongoing[];
  done: DonePuja[];
  onResume: (o: Ongoing) => void;
  onAgain: (id: PujaIconId) => void;
  onBrowse: () => void;
  onTab: (t: Tab) => void;
  onBack: () => void;
};
type Part = 'ongoing' | 'done';

const ORANGE = '#EA580C';

function Icon({ size = 24, color = ORANGE, children }: { size?: number; color?: string; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {children}
    </Svg>
  );
}

// Temple tops with flags, faded, at the top right of the page.
function TempleArt() {
  return (
    <Svg width={170} height={110} viewBox="0 0 170 110" style={styles.art} accessible={false}>
      <Defs>
        <LinearGradient id="tmpl" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FDBA74" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#FED7AA" stopOpacity="0.35" />
        </LinearGradient>
      </Defs>
      {/* side shrines */}
      <Path d="M18 110 L18 92 C18 80 28 72 34 62 C40 72 50 80 50 92 L50 110 Z" fill="url(#tmpl)" />
      <Path d="M124 110 L124 88 C124 74 136 66 142 54 C148 66 160 74 160 88 L160 110 Z" fill="url(#tmpl)" />
      {/* main shikhara */}
      <Path d="M58 110 L58 80 C58 56 74 44 86 18 C98 44 114 56 114 80 L114 110 Z" fill="url(#tmpl)" />
      <Path d="M86 18 L86 4 M86 4 L98 8 L86 12" stroke="#F59E0B" strokeWidth="1.8" fill="#FDBA74" />
      <Path d="M34 62 L34 52 M34 52 L43 55 L34 58" stroke="#F59E0B" strokeWidth="1.5" fill="#FDBA74" />
      <Path d="M142 54 L142 44 M142 44 L151 47 L142 50" stroke="#F59E0B" strokeWidth="1.5" fill="#FDBA74" />
      {/* birds */}
      <Path d="M20 22 q4 -4 8 0 q4 -4 8 0" stroke="#F59E0B" strokeWidth="1.4" fill="none" />
      <Path d="M44 36 q3 -3 6 0 q3 -3 6 0" stroke="#F59E0B" strokeWidth="1.2" fill="none" />
    </Svg>
  );
}

export default function MyPujas({ ongoing, done, onResume, onAgain, onBrowse, onTab, onBack }: Props) {
  const t = useT();
  const [part, setPart] = useState<Part>('ongoing');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.head}>
        <TempleArt />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <PageBack onPress={onBack} />
          <Text style={styles.h1}>{t('मेरी पूजाएँ')}</Text>
        </View>
        <Text style={styles.sub}>{t('आपकी चल रही और पूरी हुई पूजाओं की सूची')}</Text>
      </View>

      <View style={styles.seg}>
        {(['ongoing', 'done'] as Part[]).map((p) => {
          const on = p === part;
          const c = on ? colors.white : colors.ink;
          return (
            <Pressable key={p} onPress={() => setPart(p)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.segBtn, on && styles.segOn]}>
              {p === 'ongoing'
                ? <Icon size={24} color={c}><Path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><Path d="M21 3v5h-5" /><Path d="M10 9l5 3-5 3z" fill={c} /></Icon>
                : <Icon size={24} color={c}><Circle cx="12" cy="12" r="9" /><Path d="M8 12l3 3 5-6" /></Icon>}
              <Text style={[styles.segText, { color: c }]}>
                {p === 'ongoing' ? t('चल रही ({n})', { n: ongoing.length }) : t('पूरी हुई ({n})', { n: done.length })}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12 }}>
        {part === 'ongoing' &&
          ongoing.map((o) => {
            const total = VIDHI[o.icon].length;
            const stage = VIDHI[o.icon][o.step];
            // Stages already finished, out of all of them.
            const pct = Math.round((o.step / total) * 100);
            return (
              <View key={o.icon} style={styles.card}>
                <View style={styles.row}>
                  <View style={styles.iconBox}><PujaIcon id={o.icon} size={68} /></View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.name}>{t(PUJA_NAMES[o.icon])}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Icon size={18} color={colors.muted}><Path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" /><Path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" /></Icon>
                      <Text style={[styles.meta, { flex: 1 }]}>{t('चरण {a} / {b} · {stage} पर रुकी', { a: o.step + 1, b: total, stage: stage?.name ?? '' })}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.progRow} accessible accessibilityLabel={t('{n} प्रतिशत पूरी', { n: pct })}>
                  <View style={styles.track}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
                  <Text style={styles.pct}>{pct}%</Text>
                </View>
                <Pressable onPress={() => onResume(o)} accessibilityRole="button" accessibilityLabel={t('{name} वहीं से जारी रखें', { name: t(PUJA_NAMES[o.icon]) })} style={styles.resumeBar}>
                  <Text style={styles.resumeText}>{t('वहीं से जारी रखें →')}</Text>
                  <View style={styles.resumeBtn}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" accessible={false}><Path d="M6 4l14 8-14 8z" fill={colors.white} /></Svg>
                    <Text style={styles.resumeBtnText}>{t('जारी रखें')}</Text>
                  </View>
                </Pressable>
              </View>
            );
          })}

        {part === 'done' &&
          done.map((d, i) => (
            <View key={d.icon + i} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.iconBox}><PujaIcon id={d.icon} size={68} /></View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{t(PUJA_NAMES[d.icon])}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon size={18} color="#15803D"><Circle cx="12" cy="12" r="9" /><Path d="M8 12l3 3 5-6" /></Icon>
                    <Text style={styles.meta}>{t('संपन्न')} · {d.when}</Text>
                  </View>
                </View>
              </View>
              <Pressable onPress={() => onAgain(d.icon)} accessibilityRole="button" accessibilityLabel={t('{name} फिर से करें', { name: t(PUJA_NAMES[d.icon]) })} style={styles.resumeBar}>
                <Text style={styles.resumeText}>{t('यह पूजा फिर से करें →')}</Text>
                <View style={styles.resumeBtn}>
                  <Icon size={18} color={colors.white}><Path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><Path d="M3 3v5h5" /></Icon>
                  <Text style={styles.resumeBtnText}>{t('फिर से करें')}</Text>
                </View>
              </Pressable>
            </View>
          ))}

        {((part === 'ongoing' && ongoing.length === 0) || (part === 'done' && done.length === 0)) && (
          <View style={styles.empty}>
            <Text style={{ fontSize: 40 }}>🪔</Text>
            <Text style={styles.emptyText}>{t(part === 'ongoing' ? 'अभी कोई पूजा अधूरी नहीं है।' : 'अभी तक कोई पूजा पूरी नहीं हुई।')}</Text>
            <Pressable onPress={onBrowse} accessibilityRole="button" style={styles.browse}>
              <Text style={styles.browseText}>{t('पूजा चुनें')}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
      <BottomNav active="mine" onTab={onTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFAF4' },
  head: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 16, gap: 4, minHeight: 110, backgroundColor: '#FFF4E6', overflow: 'hidden' },
  art: { position: 'absolute', right: 0, bottom: 0 },
  h1: { fontSize: 30, fontWeight: '800', color: '#7C2D12' },
  sub: { fontSize: 15, color: colors.ink, maxWidth: '72%' },
  seg: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  segBtn: { flex: 1, flexDirection: 'row', gap: 8, minHeight: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1.5, borderColor: '#F3E3D3' },
  segOn: { backgroundColor: ORANGE, borderColor: ORANGE, elevation: 3, shadowColor: '#C2410C', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  segText: { fontSize: 17, fontWeight: '700' },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 14, gap: 12, borderWidth: 1, borderColor: '#F3E3D3', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  meta: { fontSize: 14, color: colors.muted },
  progRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: '#FFEDD5', overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6, backgroundColor: ORANGE },
  pct: { fontSize: 15, fontWeight: '700', color: ORANGE, minWidth: 40, textAlign: 'right' },
  resumeBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF4E6', borderRadius: 16, paddingLeft: 16, paddingRight: 8, paddingVertical: 8 },
  resumeText: { fontSize: 16, fontWeight: '700', color: ORANGE },
  resumeBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: ORANGE, borderRadius: 14, paddingHorizontal: 16, minHeight: 46 },
  resumeBtnText: { fontSize: 16, fontWeight: '700', color: colors.white },
  empty: { alignItems: 'center', gap: 12, marginTop: 30 },
  emptyText: { fontSize: 15, color: colors.muted },
  browse: { backgroundColor: ORANGE, borderRadius: 999, paddingHorizontal: 20, minHeight: 44, justifyContent: 'center' },
  browseText: { fontSize: 15, fontWeight: '700', color: colors.white },
});
