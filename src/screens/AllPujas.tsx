import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import PujaIcon, { type PujaIconId } from '../components/PujaIcon';
import BottomNav, { type Tab } from '../components/BottomNav';
import { PUJA_NAMES, SITUATIONS } from '../data';
import { PUJA_INTRO } from '../pujaIntro';
import { VIDHI, samagriFor } from '../pujaVidhi';
import { colors } from '../theme';
import { GRAHAS, type PujaInfo } from '../grahaPuja';
import { PUJA_INFO } from '../pujaInfo';
import PujaInfoPage from './PujaInfoPage';
import { PageBack } from '../components/ui';
import { useT } from '../i18n';

type Props = { onPuja: (id: PujaIconId) => void; onTab: (t: Tab) => void; onAsk: () => void; onBack: () => void };

const MAROON = '#6E1423';

// Categories, laid out like the user's design picture (photos cut from it into assets/cat/).
// `pujas` lists only pujas the app really has. A category with none yet says "जल्द आ रहा है"
// and opens Pandit ji's chat instead, so no count promises pujas that don't exist.
// SAMPLE grouping: the religious team should check which puja sits in which category.
// `more`: pujas of this category not in the app yet, shown as "जल्द आ रहा है".
type Cat = { id: string; tint: string; title: string; sub: string; img: ImageSourcePropType; pujas: PujaIconId[]; more: string[] };
const CATS: Cat[] = [
  { id: 'devi', tint: '#C2410C', title: 'देवी-देवता पूजा', sub: 'गणेश, शिव, विष्णु, दुर्गा, लक्ष्मी आदि', img: require('../../assets/cat/devi.jpg'), pujas: ['ganesh', 'satyanarayan', 'lakshmi', 'rudrabhishek', 'saraswati'], more: ['शिव पूजा', 'विष्णु पूजा', 'दुर्गा पूजा', 'हनुमान पूजा', 'राम दरबार पूजा', 'कृष्ण पूजा', 'काली पूजा', 'गौरी पूजा', 'सूर्य देव पूजा', 'शनि देव पूजा', 'कुबेर पूजा', 'भैरव पूजा', 'कार्तिकेय पूजा', 'विश्वकर्मा पूजा', 'अन्नपूर्णा पूजा', 'गायत्री माता पूजा', 'संतोषी माता पूजा', 'बगलामुखी पूजा'] },
  { id: 'graha', tint: '#5F3DC4', title: 'शांति एवं ग्रह दोष पूजा', sub: 'नवग्रह, शनि शांति, मंगल दोष आदि', img: require('../../assets/cat/graha.jpg'), pujas: ['navgrah', 'shani', 'kaalsarp'], more: ['साढ़ेसाती शांति', 'मंगल दोष (मांगलिक) शांति', 'राहु शांति', 'केतु शांति', 'पितृ दोष शांति', 'सूर्य ग्रह शांति', 'चंद्र ग्रह शांति', 'गुरु (बृहस्पति) शांति', 'शुक्र ग्रह शांति', 'बुध ग्रह शांति', 'ग्रहण दोष शांति', 'मूल नक्षत्र शांति'] },
  { id: 'havan', tint: '#E8590C', title: 'हवन एवं यज्ञ', sub: 'गणेश हवन, नवग्रह हवन, चंडी हवन आदि', img: require('../../assets/cat/havan.jpg'), pujas: ['havan'], more: ['गणेश हवन', 'नवग्रह हवन', 'चंडी हवन', 'महामृत्युंजय हवन', 'लक्ष्मी हवन', 'रुद्र हवन', 'सुदर्शन हवन', 'गायत्री हवन', 'वास्तु हवन', 'धन्वंतरि हवन', 'सत्यनारायण हवन'] },
  { id: 'griha', tint: '#2F9E44', title: 'गृह एवं वास्तु पूजा', sub: 'गृह प्रवेश, वास्तु शांति, भूमि पूजन आदि', img: require('../../assets/cat/griha.jpg'), pujas: ['griha_pravesh'], more: ['वास्तु शांति', 'भूमि पूजन', 'नींव पूजन (शिलान्यास)', 'गृह शांति', 'कुआँ / बोरवेल पूजन', 'नए ऑफिस का पूजन', 'दुकान उद्घाटन पूजन'] },
  { id: 'janm', tint: '#1C7ED6', title: 'जन्म एवं बाल संस्कार', sub: 'नामकरण, अन्नप्राशन, मुंडन आदि', img: require('../../assets/cat/janm.jpg'), pujas: ['namkaran'], more: ['गर्भाधान संस्कार', 'पुंसवन संस्कार', 'गोद भराई (सीमंतोन्नयन)', 'जातकर्म संस्कार', 'छठी पूजा', 'अन्नप्राशन', 'मुंडन संस्कार', 'कर्णवेध संस्कार', 'उपनयन (जनेऊ) संस्कार', 'जन्मदिन पूजा'] },
  { id: 'shiksha', tint: '#F59F00', title: 'शिक्षा एवं ज्ञान पूजा', sub: 'सरस्वती पूजा, विद्यारंभ, पुस्तक पूजा आदि', img: require('../../assets/cat/shiksha.jpg'), pujas: ['saraswati'], more: ['विद्यारंभ संस्कार', 'अक्षरारंभ', 'पुस्तक पूजा', 'बसंत पंचमी पूजा', 'गुरु पूर्णिमा पूजा', 'परीक्षा से पहले पूजा', 'हयग्रीव पूजा'] },
  { id: 'dhan', tint: '#D4A017', title: 'धन एवं समृद्धि पूजा', sub: 'लक्ष्मी पूजा, कुबेर पूजा, धनतेरस आदि', img: require('../../assets/cat/dhan.jpg'), pujas: ['lakshmi', 'diya'], more: ['कुबेर पूजा', 'धनतेरस पूजा', 'श्री यंत्र पूजा', 'वैभव लक्ष्मी व्रत पूजा', 'महालक्ष्मी व्रत पूजा', 'अक्षय तृतीया पूजा', 'बही-खाता (चोपड़ा) पूजन', 'व्यापार वृद्धि पूजा'] },
  { id: 'vrat', tint: '#E64980', title: 'व्रत एवं त्योहार पूजा', sub: 'एकादशी, नवरात्रि, शिवरात्रि, दिवाली आदि', img: require('../../assets/cat/vrat.jpg'), pujas: ['diya', 'satyanarayan'], more: ['एकादशी व्रत पूजा', 'पूर्णिमा व्रत पूजा', 'प्रदोष व्रत पूजा', 'संकष्टी चतुर्थी पूजा', 'नवरात्रि पूजा', 'महाशिवरात्रि पूजा', 'जन्माष्टमी पूजा', 'राम नवमी पूजा', 'हनुमान जयंती पूजा', 'गणेश चतुर्थी पूजा', 'करवा चौथ पूजा', 'हरतालिका तीज पूजा', 'छठ पूजा', 'वट सावित्री पूजा', 'अहोई अष्टमी पूजा', 'गोवर्धन पूजा', 'भाई दूज पूजा', 'रक्षा बंधन पूजा', 'होलिका दहन पूजा', 'मकर संक्रांति पूजा'] },
  { id: 'path', tint: '#9C36B5', title: 'पाठ एवं मंत्र जाप', sub: 'सुंदरकांड, हनुमान चालीसा, महामृत्युंजय आदि', img: require('../../assets/cat/path.jpg'), pujas: ['sundarkand'], more: ['हनुमान चालीसा पाठ', 'बजरंग बाण पाठ', 'अखंड रामायण पाठ', 'श्रीमद्भगवद्गीता पाठ', 'दुर्गा सप्तशती पाठ', 'विष्णु सहस्रनाम पाठ', 'ललिता सहस्रनाम पाठ', 'आदित्य हृदय स्तोत्र', 'शिव पुराण कथा', 'श्रीमद्भागवत कथा', 'महामृत्युंजय जाप', 'गायत्री मंत्र जाप'] },
  { id: 'pitru', tint: '#8B5E3C', title: 'पितृ एवं श्राद्ध कर्म', sub: 'पितृ तर्पण, श्राद्ध, पिंडदान आदि', img: require('../../assets/cat/pitru.jpg'), pujas: [], more: ['पितृ तर्पण', 'श्राद्ध', 'पिंडदान', 'नारायण बलि', 'त्रिपिंडी श्राद्ध', 'पितृ दोष निवारण पूजा', 'गया श्राद्ध', 'अमावस्या तर्पण', 'वार्षिक श्राद्ध (बरसी)', 'तेरहवीं संस्कार'] },
  { id: 'swasthya', tint: '#2B8A3E', title: 'स्वास्थ्य एवं आयुष्य पूजा', sub: 'महामृत्युंजय, आयुष्य होम, धन्वंतरि पूजा आदि', img: require('../../assets/cat/swasthya.jpg'), pujas: [], more: ['महामृत्युंजय जाप', 'आयुष्य होम', 'धन्वंतरि पूजा', 'आरोग्य हवन', 'सूर्य उपासना', 'हनुमान उपासना'] },
  { id: 'yatra', tint: '#1971C2', title: 'यात्रा एवं शुभ कार्य पूजा', sub: 'वाहन पूजा, यात्रा पूजा, व्यवसाय आरंभ आदि', img: require('../../assets/cat/yatra.jpg'), pujas: [], more: ['वाहन पूजा', 'यात्रा से पहले पूजा', 'विदेश यात्रा पूजा', 'व्यवसाय आरंभ पूजा', 'दुकान उद्घाटन पूजा', 'नया ऑफिस पूजन', 'मशीन / औज़ार पूजा', 'नई नौकरी पूजा'] },
  { id: 'prakriti', tint: '#5C940D', title: 'प्रकृति एवं देव पूजा', sub: 'सूर्य पूजा, तुलसी पूजा, गोवर्धन, नाग पूजा आदि', img: require('../../assets/cat/prakriti.jpg'), pujas: [], more: ['सूर्य पूजा', 'चंद्र पूजा', 'तुलसी पूजा', 'तुलसी विवाह', 'गोवर्धन पूजा', 'नाग पंचमी पूजा', 'पीपल पूजा', 'वट वृक्ष पूजा', 'गौ पूजा (गोपाष्टमी)', 'गंगा पूजन'] },
  { id: 'adhyatm', tint: '#7048E8', title: 'आध्यात्मिक अनुष्ठान', sub: 'रुद्राभिषेक, आरती, भजन, कीर्तन, सत्संग, जाप आदि', img: require('../../assets/cat/adhyatm.jpg'), pujas: ['rudrabhishek', 'sundarkand'], more: ['आरती', 'भजन-कीर्तन', 'सत्संग', 'जागरण', 'अखंड दीप', 'ध्यान और जप', 'कथा श्रवण'] },
];

function Layers() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24">
      <Path d="M12 3l9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5" stroke={MAROON} strokeWidth="2" fill="none" strokeLinejoin="round" />
    </Svg>
  );
}

// A category card that opens as a drop-down: its pujas to start, then the ones coming later.
function CatCard({ c, open, onToggle, onPuja, onAsk, onInfo }: { c: Cat; open: boolean; onToggle: () => void; onPuja: (id: PujaIconId) => void; onAsk: () => void; onInfo: (i: PujaInfo) => void }) {
  const t = useT();
  const n = c.pujas.length;
  return (
    <View style={[styles.catWrap, open && [styles.catWrapOpen, { borderColor: c.tint }]]}>
    <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${t(c.title)}, ${n ? t('{n} पूजाएँ', { n }) : t('जल्द आ रहा है')}`} style={({ pressed }) => [styles.cat, pressed && { opacity: 0.85 }]}>
      <Image source={c.img} style={styles.catImg} resizeMode="cover" />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.catTitle} numberOfLines={1}>{t(c.title)}</Text>
        <Text style={styles.catSub} numberOfLines={1}>{t(c.sub)}</Text>
        <View style={[styles.count, !n && styles.countSoon]}>
          {n > 0 && <Layers />}
          <Text style={[styles.countText, !n && { color: '#8A6A4F' }]}>{t('{n} पूजाएँ', { n: n + c.more.length })}{n ? ` · ${t('{n} विधि सहित', { n })}` : ''}</Text>
        </View>
      </View>
      <View style={[styles.goCircle, open && { transform: [{ rotate: '90deg' }] }]}><Text style={styles.goText}>›</Text></View>
    </Pressable>
    {open && (
      <View style={styles.drop}>
        {c.pujas.map((id) => (
          <Pressable key={id} onPress={() => onPuja(id)} accessibilityRole="button" accessibilityLabel={t('{name} शुरू करें', { name: t(PUJA_NAMES[id]) })} style={({ pressed }) => [styles.dropRow, pressed && { opacity: 0.8 }]}>
            <PujaIcon id={id} size={38} />
            <View style={{ flex: 1 }}>
              <Text style={styles.dropName}>{t(PUJA_NAMES[id])}</Text>
              <Text style={styles.dropMeta}>{[PUJA_INTRO[id]?.duration && t(PUJA_INTRO[id].duration), t('{n} चरण', { n: VIDHI[id].length }), t('{n} सामग्री', { n: samagriFor(id).length })].filter(Boolean).join(' · ')}</Text>
            </View>
            <Text style={styles.startBtn}>{t('शुरू करें')}</Text>
          </Pressable>
        ))}
        {c.more.length > 0 && (
          <>
            <Text style={styles.soonHead}>{t(n ? 'और पूजाएँ' : 'इस श्रेणी की पूजाएँ')} ({c.more.length}) · {t('जानकारी देखें, पूरी विधि जल्द')}</Text>
            <View style={styles.soonWrap}>
              {c.more.map((m) => {
                const info = PUJA_INFO[m];
                // a tile takes the colour of its graha or puja, else of its category
                const gs = info?.grahas ?? [];
                const g = gs.length === 1 ? GRAHAS[gs[0]] : null;
                const tint = g ? (g.hex === '#E9EEF5' || g.hex === '#F8E1EC' ? g.ink : g.hex) : info ? info.colour : c.tint;
                return (
                  <Pressable key={m} onPress={() => (info ? onInfo(info) : onAsk())} accessibilityRole="button" accessibilityLabel={info ? `${t(m)}, ${t('जानकारी देखें')}` : `${t(m)}, ${t('जल्द आ रही है, पंडित जी से पूछें')}`} style={({ pressed }) => [styles.soonTile, { backgroundColor: tint + '14', borderColor: tint + '55' }, pressed && { opacity: 0.7 }]}>
                    {g ? (
                      <View style={[styles.soonSym, { backgroundColor: g.hex }]}><Text style={{ color: g.ink, fontSize: 12, fontWeight: '700' }}>{g.symbol}</Text></View>
                    ) : (
                      <View style={[styles.soonSym, { backgroundColor: tint }]}><Text style={{ color: '#FFFFFF', fontSize: info?.symbol ? 13 : 11, fontWeight: '700' }}>{info?.symbol ?? (info ? '✦' : 'ॐ')}</Text></View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.soonName, { color: tint }]} numberOfLines={2}>{t(m)}</Text>
                      {info && <Text style={styles.soonMore}>{t('जानकारी देखें')} ›</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Pressable onPress={onAsk} accessibilityRole="button" style={styles.askRow}>
              <Text style={styles.askText}>{t('इनके बारे में पंडित जी से पूछिए →')}</Text>
            </Pressable>
          </>
        )}
      </View>
    )}
    </View>
  );
}

function SearchIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Circle cx="11" cy="11" r="7" stroke={MAROON} strokeWidth="2" fill="none" />
      <Path d="M16.5 16.5L21 21" stroke={MAROON} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

// Short "what it is for" line for every puja, from the intro or the Finder situation.
const ABOUT: Record<PujaIconId, string> = Object.fromEntries(
  (Object.keys(PUJA_NAMES) as PujaIconId[]).map((id) => [
    id,
    PUJA_INTRO[id]?.about ?? SITUATIONS.find((s) => s.icon === id)?.why ?? '',
  ]),
) as Record<PujaIconId, string>;

export default function AllPujas({ onPuja, onTab, onAsk, onBack }: Props) {
  const t = useT();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Cat | null>(null);
  const ids = Object.keys(PUJA_NAMES) as PujaIconId[];
  const query = q.trim();
  const list = useMemo(() => {
    const base = cat ? cat.pujas : ids;
    if (!query) return base;
    // search also matches a category's words, e.g. "हवन" or "नवग्रह"
    return ids.filter((id) => PUJA_NAMES[id].includes(query) || id.includes(query.toLowerCase()) || CATS.some((c) => c.pujas.includes(id) && (c.title.includes(query) || c.sub.includes(query))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat]);
  const showList = !!cat || !!query;

  // Android back closes the category first, then leaves the tab as before.
  useEffect(() => {
    if (!showList) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setCat(null); setQ(''); return true; });
    return () => sub.remove();
  }, [showList]);

  const [openId, setOpenId] = useState<string | null>(null);
  const [info, setInfo] = useState<{ info: PujaInfo; category: string } | null>(null);
  useEffect(() => {
    if (!info) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setInfo(null); return true; });
    return () => sub.remove();
  }, [info]);
  const toggle = (id: string) => { setOpenId((o) => (o === id ? null : id)); };

  if (info) return <PujaInfoPage info={info.info} category={info.category} onBack={() => setInfo(null)} onAsk={onAsk} />;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 18 }} keyboardShouldPersistTaps="handled" stickyHeaderIndices={[1]}>
        {cat ? (
          <View style={styles.catHead}>
            <Pressable onPress={() => { setCat(null); setQ(''); }} accessibilityRole="button" accessibilityLabel={t('सभी श्रेणियाँ')} hitSlop={10} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.h1}>{t(cat.title)}</Text>
              <Text style={styles.sub}>{t('{n} पूजाएँ · हर पूजा की पूरी सामग्री और विधि', { n: cat.pujas.length })}</Text>
            </View>
          </View>
        ) : (
          <View>
            <View accessible accessibilityRole="header" accessibilityLabel={t('सभी पूजा श्रेणियाँ. Panditji AI में उपलब्ध सभी प्रमुख पूजा और अनुष्ठानों की श्रेणियाँ')}>
              <Image source={require('../../assets/cat/header.jpg')} style={styles.banner} resizeMode="cover" />
            </View>
            <View style={{ position: 'absolute', left: 10, top: 10 }}><PageBack onPress={onBack} /></View>
          </View>
        )}
        <View style={styles.searchWrap}>
          <View style={styles.search}>
            <SearchIcon />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={t('पूजा या श्रेणी खोजें (जैसे: गृह प्रवेश, लक्ष्मी पूजा)')}
              placeholderTextColor="#9C8572"
              style={styles.searchInput}
              accessibilityLabel={t('पूजा खोजें')}
            />
          </View>
        </View>

        {!showList && (
          <View style={styles.grid}>
            {CATS.map((c) => <CatCard key={c.id} c={c} open={openId === c.id} onToggle={() => toggle(c.id)} onPuja={onPuja} onAsk={onAsk} onInfo={(i) => setInfo({ info: i, category: c.title })} />)}
          </View>
        )}

        {showList && (
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            {list.map((id) => {
              const n = samagriFor(id).length;
              const st = VIDHI[id].length;
              const time = PUJA_INTRO[id]?.duration;
              return (
                <Pressable key={id} onPress={() => onPuja(id)} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
                  <PujaIcon id={id} size={56} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.name}>{t(PUJA_NAMES[id])}</Text>
                    <Text style={styles.about} numberOfLines={2}>{ABOUT[id]}</Text>
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                      {time && <Text style={styles.chip}>{t(time)}</Text>}
                      <Text style={styles.chip}>{t('{n} चरण', { n: st })}</Text>
                      <Text style={styles.chip}>{t('{n} सामग्री', { n })}</Text>
                    </View>
                  </View>
                  <Text style={styles.go}>›</Text>
                </Pressable>
              );
            })}
            {list.length === 0 && (
              <Pressable onPress={onAsk} accessibilityRole="button">
                <Text style={styles.empty}>{t('“{q}” नाम की पूजा अभी ऐप में नहीं है। पंडित जी से पूछिए →', { q })}</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
      <BottomNav active="pujas" onTab={onTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  banner: { width: '100%', height: 112 },
  catHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F6E6D0', alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 26, color: MAROON, marginTop: -3 },
  h1: { fontFamily: 'serif', fontSize: 22, fontWeight: '700', color: MAROON },
  sub: { fontSize: 13, color: colors.muted },
  searchWrap: { backgroundColor: colors.cream, paddingHorizontal: 16, paddingVertical: 10 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, borderRadius: 24, paddingHorizontal: 14, backgroundColor: '#FFFDF8', borderWidth: 1.5, borderColor: '#E7C98F', shadowColor: '#7A1F1F', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, paddingVertical: 8 },
  grid: { paddingHorizontal: 12, gap: 9 },
  catWrap: { borderRadius: 16, backgroundColor: '#FBF1E4', borderWidth: 1, borderColor: '#F0DFC8', shadowColor: '#7A1F1F', shadowOpacity: 0.12, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  catWrapOpen: { borderColor: '#E2A93B', borderWidth: 1.5 },
  drop: { paddingHorizontal: 10, paddingBottom: 10, gap: 8, borderTopWidth: 1, borderTopColor: '#EBD5B5', paddingTop: 10 },
  dropRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFDF8', borderRadius: 12, padding: 8, borderWidth: 1, borderColor: '#F0DFC8' },
  dropName: { fontSize: 15, fontWeight: '700', color: MAROON },
  dropMeta: { fontSize: 11.5, color: '#6B5847' },
  startBtn: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF', backgroundColor: MAROON, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, overflow: 'hidden' },
  soonHead: { fontSize: 12.5, fontWeight: '700', color: '#8A6A4F', marginTop: 2 },
  soonWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6 },
  soonTile: { width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFFDF8', borderRadius: 10, borderWidth: 1, borderColor: '#EBDCC6', paddingHorizontal: 9, paddingVertical: 8, minHeight: 40 },
  soonSym: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  soonName: { fontSize: 13, fontWeight: '700' },
  soonMore: { fontSize: 11, color: '#8A6A4F' },
  askRow: { alignSelf: 'flex-start', paddingVertical: 4 },
  askText: { fontSize: 13.5, fontWeight: '700', color: MAROON },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 5, paddingRight: 10 },
  catImg: { width: 104, height: 66, borderRadius: 12 },
  catTitle: { fontFamily: 'serif', fontSize: 16.5, fontWeight: '700', color: MAROON },
  catSub: { fontSize: 11.5, color: '#4A3B33' },
  count: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: '#F7DFB0', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginTop: 1 },
  countSoon: { backgroundColor: '#EFE6DA' },
  countText: { fontSize: 11.5, fontWeight: '700', color: MAROON },
  goCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: '#E2A93B', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF8' },
  goText: { fontSize: 20, color: MAROON, marginTop: -3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.line },
  name: { fontSize: 17, fontWeight: '700', color: colors.ink },
  about: { fontSize: 13, lineHeight: 19, color: colors.muted },
  chip: { fontSize: 11.5, fontWeight: '600', color: colors.todayText, backgroundColor: colors.today, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden' },
  go: { fontSize: 26, color: '#C2410C', paddingLeft: 2 },
  empty: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 20 },
});
