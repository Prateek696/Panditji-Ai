import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { PujaIconId } from './PujaIcon';
import { PUJA_NAMES } from '../data';
import { useT } from '../i18n';

// Two rows for Home, made to match the user's design picture:
// "पूजा के प्रकार" as photo cards with a cream label strip, "नियमित पूजाएँ" as round photos in a maroon ring.
// Photos are cut from that picture (assets/puja/).
const MAROON = '#6E1423';
const RING = '#9F1D2B';
const GOLD = '#D89B2B';

function Lotus({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 40 32">
      <Path d="M20 4 C15 10 15 18 20 24 C25 18 25 10 20 4 Z" fill="#F2B544" stroke={GOLD} strokeWidth="1.2" />
      <Path d="M20 24 C14 22 9 16 9 9 C14 11 18 16 20 24 Z" fill="#F7C866" stroke={GOLD} strokeWidth="1.2" />
      <Path d="M20 24 C26 22 31 16 31 9 C26 11 22 16 20 24 Z" fill="#F7C866" stroke={GOLD} strokeWidth="1.2" />
      <Path d="M20 25 C12 26 5 22 2 16 C8 15 15 19 20 25 Z" fill="#FAD98C" stroke={GOLD} strokeWidth="1.2" />
      <Path d="M20 25 C28 26 35 22 38 16 C32 15 25 19 20 25 Z" fill="#FAD98C" stroke={GOLD} strokeWidth="1.2" />
      <Path d="M8 28 H32" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" />
      <Path d="M20 0 V3 M18.5 1.5 H21.5" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" />
    </Svg>
  );
}

export function Head({ title, onAll }: { title: string; onAll: () => void }) {
  const t = useT();
  return (
    <View style={styles.head}>
      <Lotus />
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.h2, { flexShrink: 0, maxWidth: '58%' }]}>{title}</Text>
      <View style={[styles.flourish, { flexShrink: 1 }]}>
        <View style={styles.diamond} />
        <View style={styles.line} />
      </View>
      <Pressable onPress={onAll} accessibilityRole="button" hitSlop={10} accessibilityLabel={t('सब देखें')} style={[styles.allBtn, { flexShrink: 1 }]}>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.all, { flexShrink: 1 }]}>{t('सब देखें')}</Text>
        <Text style={[styles.all, { fontSize: 18 }]}>→</Text>
      </Pressable>
    </View>
  );
}

type TypesProps = { onPuja: (id: PujaIconId) => void; onAsk: () => void; onJaap: () => void; onFinder: () => void; onToday: () => void; onAll: () => void };

export function PujaTypes({ onPuja, onAsk, onJaap, onFinder, onToday, onAll }: TypesProps) {
  const t = useT();
  const items: { label: string; img: ImageSourcePropType; onPress: () => void }[] = [
    { label: 'हवन', img: require('../../assets/puja/type-havan.jpg'), onPress: () => onPuja('havan') },
    { label: 'जाप', img: require('../../assets/puja/type-jaap.jpg'), onPress: onJaap },
    { label: 'शांति पूजा', img: require('../../assets/puja/type-shanti.jpg'), onPress: onFinder },
    { label: 'त्योहार पूजा', img: require('../../assets/puja/type-tyohar.jpg'), onPress: onToday },
    { label: 'पितृ पूजा', img: require('../../assets/puja/type-pitru.jpg'), onPress: onAsk },
  ];
  return (
    <>
      <Head title={t('पूजा के प्रकार')} onAll={onAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((it) => (
          <Pressable key={it.label} onPress={it.onPress} accessibilityRole="button" accessibilityLabel={t(it.label)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
            <Image source={it.img} style={styles.cardImg} resizeMode="cover" />
            <View style={styles.cardLabel}>
              <Text style={styles.cardText} numberOfLines={1}>{t(it.label)}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}

const REGULAR: { id: PujaIconId; img: ImageSourcePropType }[] = [
  { id: 'ganesh', img: require('../../assets/puja/ganesh.jpg') },
  { id: 'satyanarayan', img: require('../../assets/puja/satyanarayan.jpg') },
  { id: 'lakshmi', img: require('../../assets/puja/lakshmi.jpg') },
  { id: 'rudrabhishek', img: require('../../assets/puja/rudrabhishek.jpg') },
  { id: 'griha_pravesh', img: require('../../assets/puja/griha_pravesh.jpg') },
];

export function RegularPujas({ onPuja, onAll }: { onPuja: (id: PujaIconId) => void; onAll: () => void }) {
  const t = useT();
  return (
    <>
      <Head title={t('नियमित पूजाएँ')} onAll={onAll} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.row, { gap: 12 }]}>
        {REGULAR.map(({ id, img }) => (
          <Pressable key={id} onPress={() => onPuja(id)} accessibilityRole="button" accessibilityLabel={t(PUJA_NAMES[id])} style={({ pressed }) => [styles.round, pressed && { opacity: 0.85 }]}>
            <View style={styles.ring}>
              <Image source={img} style={styles.roundImg} resizeMode="cover" />
            </View>
            <Text style={styles.roundText} numberOfLines={2}>{t(PUJA_NAMES[id])}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}

// sized so 3 cards and half of the 4th fit a phone, a hint that the row scrolls
const CARD = 88;
const CIRCLE = 80;

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginTop: 24, marginBottom: 12 },
  h2: { fontFamily: 'serif', fontSize: 24, fontWeight: '700', color: MAROON },
  flourish: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 4 },
  diamond: { width: 7, height: 7, backgroundColor: GOLD, transform: [{ rotate: '45deg' }] },
  line: { width: 44, height: 1.2, backgroundColor: GOLD, opacity: 0.8 },
  allBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  all: { fontSize: 15, fontWeight: '700', color: MAROON },
  row: { paddingHorizontal: 16, gap: 10, paddingBottom: 8 },
  card: {
    width: CARD, borderRadius: 16, backgroundColor: '#FBF3E6', overflow: 'hidden',
    shadowColor: '#7A1F1F', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  cardImg: { width: CARD, height: CARD },
  cardLabel: { marginTop: -10, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: '#FBF3E6', minHeight: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EFE1CB', borderBottomWidth: 0 },
  cardText: { fontSize: 14, fontWeight: '700', color: MAROON },
  round: { width: CIRCLE + 8, alignItems: 'center', gap: 8 },
  ring: { width: CIRCLE + 8, height: CIRCLE + 8, borderRadius: (CIRCLE + 8) / 2, borderWidth: 2, borderColor: RING, padding: 2, backgroundColor: '#FFFFFF' },
  roundImg: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 },
  roundText: { fontSize: 14, lineHeight: 19, fontWeight: '700', color: MAROON, textAlign: 'center' },
});
