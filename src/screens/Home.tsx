import { useMemo, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import PujaIcon from '../components/PujaIcon';
import PanditJi, { type PanditLook } from '../components/PanditJi';
import { Head, PujaTypes, RegularPujas } from '../components/PujaRows';
import { FestivalRow } from '../components/FestivalRow';
import type { Festival } from '../festivals';
import HeroSlides from '../components/HeroSlides';
import { LogoMark, ZodiacIcon } from '../components/HomeArt';
import { colors } from '../theme';
import { PanchangCorner } from '../components/TodayCard';
import BottomNav, { type Tab } from '../components/BottomNav';
import { panchangFor } from '../panchang';
import { nextEkadashi, specialsFor } from '../todaySpecial';
import { useT } from '../i18n';

// Home in the style of the "Bring the Divine Closer" design: logo bar, hero with temple art,
// one main button, what the app gives, services, a coming-soon banner and the pujas.
type Props = { name: string; onAsk: () => void; onResume: () => void; onFinder: () => void; onToday: () => void; onBhavishya: () => void; onJaap: () => void; jaapToday: number; jaapStreak: number; onFestival: (f: Festival) => void; onPuja: (id: string) => void; onTab: (t: Tab) => void };

const SERIF = 'serif'; // Android's serif font, for headings like the design
const MAROON = '#7A1F1F';
const HERO_H = 270;
const SHADOW = { textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 };
const LOOK: PanditLook = { kurta: '#FDE68A', kurtaShade: '#F59E0B', shawl: '#F59E0B', border: '#B91C1C', tilak: 'vaishnav', mala: 'tulsi', item: 'kalash', glow: '#FCD34D' };

export default function Home({ name, onAsk, onResume, onFinder, onToday, onBhavishya, onJaap, jaapToday, jaapStreak, onFestival, onPuja, onTab }: Props) {
  const t = useT();
  const today = useMemo(() => { const p = panchangFor(new Date()); return { p, specials: specialsFor(p) }; }, []);
  const ekadashi = useMemo(() => nextEkadashi(), []);
  // Next Ekadashi: "आज एकादशी", "कल एकादशी", or its date.
  const ekadashiLabel = (() => {
    const e = ekadashi;
    if (!e) return t('एकादशी');
    if (e.daysAway === 0) return t('आज\nएकादशी');
    if (e.daysAway === 1) return t('कल\nएकादशी');
    const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    const local = new Date(e.date.getTime() + 330 * 60000);
    return t('एकादशी\n{d} {m}', { d: local.getUTCDate(), m: t(MONTHS_HI[local.getUTCMonth()]) });
  })();
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* top: slideshow of temple pictures behind the logo bar and heading */}
        <View style={styles.top}>
          <HeroSlides height={HERO_H} />
          {/* logo bar; today's basics stay in the corner */}
          <View style={styles.bar}>
            <LogoMark size={40} />
            <View style={{ flex: 1 }}>
              <Text style={styles.brand}>Panditji <Text style={{ color: colors.gold }}>AI</Text></Text>
              <Text style={styles.tag}>{t('घर बैठे पूरी पूजा, हर कदम पर साथ')}</Text>
            </View>
            <PanchangCorner p={today.p} specials={today.specials} onPress={onToday} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.hello}>{t('नमस्ते {name} 🙏', { name })}</Text>
            <Text style={styles.h1} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.6}>{t('मंदिर जैसी पूजा,\nअपने घर में')}</Text>
            <View style={styles.rule} />
            <Text style={styles.lead} numberOfLines={2}>{t('AI पंडित जी बोलकर हर पूजा चरण-दर-चरण कराएँगे।')}</Text>
          </View>
        </View>

        {/* main button */}
        <View style={{ paddingHorizontal: 18, marginTop: 14 }}>
          <Pressable onPress={onAsk} accessibilityRole="button" style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" fill="#FDE68A" />
              <Path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8" stroke="#FDE68A" strokeWidth="2" fill="none" strokeLinecap="round" />
            </Svg>
            <Text style={styles.ctaText}>{t('पंडित जी से पूछिए')}</Text>
            <Text style={[styles.ctaText, { fontSize: 22 }]}>→</Text>
          </Pressable>
        </View>

        {/* what the app gives */}
        <View style={styles.trust}>
          <Trust label={jaapToday > 0 ? t('जाप माला\nआज {n}', { n: jaapToday }) : t('जाप\nमाला')} onPress={onJaap} icon={<MalaIcon />} />
          <Trust label={ekadashiLabel} icon={<Path d="M12 3c-2.5 3.2-4 5.6-4 7.6a4 4 0 0 0 8 0C16 8.6 14.5 6.2 12 3z M4 15c1.5 4 4.5 6 8 6s6.5-2 8-6 M12 21v-6" stroke={MAROON} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />} />
          <Trust label={t('आज का\nराशिफल')} onPress={onBhavishya} icon={<Path d="M14.5 3.5a8.5 8.5 0 1 0 6 13.5A7 7 0 0 1 14.5 3.5z M18 4l.8 1.7 1.7.8-1.7.8L18 9l-.8-1.7-1.7-.8 1.7-.8z" stroke={MAROON} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />} />
          <Trust label={t('आज का\nपंचांग')} last icon={<Path d="M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5 M8 14h3" stroke={MAROON} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" />} />
        </View>

        {/* jaap streak: a reason to come back every day */}
        <Pressable onPress={onJaap} accessibilityRole="button" style={({ pressed }) => [styles.streak, pressed && { opacity: 0.85 }]}>
          <Text style={styles.streakFire}>{jaapStreak > 0 ? '🔥' : '📿'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.streakTitle}>{jaapStreak > 0 ? t('{n} दिन लगातार जाप', { n: jaapStreak }) : t('आज का जाप शुरू करें')}</Text>
            <Text style={styles.streakSub}>{jaapToday > 0 ? t('आज {n} जाप हो गए · माला खोलें', { n: jaapToday }) : jaapStreak > 0 ? t('आज का जाप बाकी है, लगातार बनाए रखें') : t('रोज़ थोड़ा जाप, दिन गिनते जाएँ')}</Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </Pressable>

        {/* resume */}
        <Pressable onPress={onResume} accessibilityRole="button" style={styles.resume}>
          <PujaIcon id="satyanarayan" size={44} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#C2410C' }}>{t('पूजा जारी रखें')}</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>{t('सत्यनारायण पूजा · चरण 8 / 12')}</Text>
            <View style={styles.track}><View style={styles.fill} /></View>
          </View>
          <Text style={styles.chev}>›</Text>
        </Pressable>

        {/* services */}
        <Head title={t('हमारी सेवाएँ')} onAll={() => onTab('pujas')} />
        <View style={styles.services}>
          <Service title={t('पूजा')} sub={t('सभी पूजाएँ,\nविधि सहित')} img={require('../../assets/puja/service-puja.jpg')} onPress={() => onTab('pujas')} />
          <Service title={t('आज का दिन')} sub={t('तिथि, व्रत और\nआज की पूजा')} img={require('../../assets/cat/vrat.jpg')} onPress={onToday} />
          <Service title={t('ज्योतिष')} sub={t('राशि और\nग्रहों की बातें')} img={require('../../assets/puja/service-jyotish.jpg')} onPress={onBhavishya} />
          <Service title={t('पूजा सुझाव')} sub={t('अपनी बात बताएँ,\nपूजा सुझाएँगे')} img={require('../../assets/puja/service-sujhav.jpg')} onPress={onFinder} />
        </View>

        {/* puja rows, like the reference screenshot */}
        <FestivalRow onOpen={onFestival} onAll={() => onTab('pujas')} />
        <PujaTypes onPuja={onPuja} onAsk={onAsk} onJaap={onJaap} onFinder={onFinder} onToday={onToday} onAll={() => onTab('pujas')} />
        <RegularPujas onPuja={onPuja} onAll={() => onTab('pujas')} />
      </ScrollView>

      <BottomNav active="home" onTab={onTab} />
    </SafeAreaView>
  );
}

// A mala: a ring of beads with the big sumeru bead and tassel at the bottom.
function MalaIcon() {
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2 + Math.PI / 12;
        return <Circle key={i} cx={12 + 7.2 * Math.cos(a)} cy={10 + 7.2 * Math.sin(a)} r={1.35} fill={MAROON} />;
      })}
      <Circle cx={12} cy={17.6} r={2} fill={MAROON} />
      <Path d="M12 19.6v3 M10.6 22.8h2.8" stroke={MAROON} strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

function Trust({ label, icon, last, onPress }: { label: string; icon: ReactNode; last?: boolean; onPress?: () => void }) {
  const style = [styles.trustItem, !last && { borderRightWidth: 1, borderRightColor: '#EBCFA8' }];
  const body = (
    <>
      <Svg width={26} height={26} viewBox="0 0 24 24">{icon}</Svg>
      <Text style={styles.trustText}>{label}</Text>
    </>
  );
  // Items that open a page (राशिफल) are buttons; the rest only describe the app.
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label.replace('\n', ' ')} style={({ pressed }) => [...style, pressed && { opacity: 0.6 }]}>{body}</Pressable>
  ) : (
    <View style={style}>{body}</View>
  );
}

function Service({ title, sub, img, onPress }: { title: string; sub: string; img: ImageSourcePropType; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => [styles.service, pressed && { opacity: 0.85 }]}>
      <Image source={img} style={styles.serviceImg} resizeMode="cover" />
      <View style={styles.serviceDivider} />
      <View style={{ flex: 1 }}>
        <Text style={styles.serviceTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{title}</Text>
        <Text style={styles.serviceSub} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>{sub}</Text>
      </View>
      <Text style={styles.chev}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10 },
  brand: { fontFamily: SERIF, fontSize: 24, fontWeight: '700', color: colors.white, ...SHADOW },
  tag: { fontSize: 11.5, color: '#FDE68A', ...SHADOW },
  top: { height: HERO_H, overflow: 'hidden', backgroundColor: '#3B1510' },
  heroText: { width: '64%', paddingLeft: 18, paddingTop: 4, paddingBottom: 26, gap: 5 },
  hello: { fontSize: 14, fontWeight: '600', color: '#FDE68A', ...SHADOW },
  h1: { fontFamily: SERIF, fontSize: 24, lineHeight: 31, fontWeight: '700', color: colors.white, ...SHADOW },
  rule: { width: 44, height: 3, borderRadius: 2, backgroundColor: colors.gold },
  lead: { fontSize: 13.5, lineHeight: 19, color: '#FFF4E6', ...SHADOW },
  cta: { minHeight: 58, borderRadius: 999, backgroundColor: MAROON, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 2, borderColor: '#F5B83D', shadowColor: '#7A1F1F', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  ctaText: { fontFamily: SERIF, fontSize: 20, fontWeight: '700', color: colors.white },
  trust: { flexDirection: 'row', marginHorizontal: 18, marginTop: 16, paddingVertical: 4 },
  trustItem: { flex: 1, alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  trustText: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: '#44403C', textAlign: 'center' },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 18, marginTop: 18, backgroundColor: colors.white, borderRadius: 16, padding: 12, borderWidth: 1.5, borderColor: '#FDBA74' },
  track: { height: 6, borderRadius: 3, backgroundColor: '#FFEDD5' },
  fill: { width: '66%', height: 6, borderRadius: 3, backgroundColor: colors.buy },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 18, marginTop: 12, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 16, backgroundColor: '#3B1510', borderWidth: 1.5, borderColor: '#F5B841' },
  streakFire: { fontSize: 26 },
  streakTitle: { fontSize: 16, fontWeight: '800', color: '#FFE8A3' },
  streakSub: { fontSize: 12.5, color: '#F3D9B5', marginTop: 1 },
  services: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 18 },
  service: {
    width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FBF1E4', borderRadius: 18, padding: 7, minHeight: 82,
    borderWidth: 1, borderColor: '#F0DFC8', shadowColor: '#7A1F1F', shadowOpacity: 0.14, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  serviceImg: { width: 58, height: 58, borderRadius: 12 },
  serviceDivider: { width: 1, alignSelf: 'stretch', marginVertical: 10, backgroundColor: '#E6CFAE' },
  serviceTitle: { fontFamily: SERIF, fontSize: 17, fontWeight: '700', color: MAROON },
  serviceSub: { fontSize: 12.5, lineHeight: 17, color: '#4A3B33' },
  chev: { fontSize: 24, color: MAROON, marginRight: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 18 },
  tile: { width: '31%', flexGrow: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 8 },
});
