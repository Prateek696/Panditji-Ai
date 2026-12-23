import { useMemo, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Storage } from 'expo-sqlite/kv-store';
import { PUJA_EN, SHOPS } from '../data';
import { ITEMS, VIDHI, fillStageText, samagriFor } from '../pujaVidhi';
import { colors } from '../theme';
import PujaIcon, { type PujaIconId } from '../components/PujaIcon';
import { BackButton, BigButton } from '../components/ui';
import { useT } from '../i18n';

type Props = {
  pujaName: string;
  pujaIcon: PujaIconId;
  userName: string;
  gotra: string;
  onBack: () => void;
  onBuy: () => void;
};
type Tab = 'samagri' | 'vidhi';

// Ticks are kept per puja on the phone, so they are still there when the user comes back.
const tickKey = (id: PujaIconId) => `samagri-ticks:${id}`;
function loadTicks(id: PujaIconId): Record<string, boolean> {
  try {
    const raw = Storage.getItemSync(tickKey(id));
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

// Full samagri for the chosen puja, each item with the stages it is used in,
// and the full vidhi (procedure) stage by stage with the items each stage needs.
export default function Samagri({ pujaName, pujaIcon, userName, gotra, onBack, onBuy }: Props) {
  const t = useT();
  const stages = VIDHI[pujaIcon];
  const list = useMemo(() => samagriFor(pujaIcon), [pujaIcon]);
  const [tab, setTab] = useState<Tab>('samagri');
  const [checked, setCheckedState] = useState<Record<string, boolean>>(() => loadTicks(pujaIcon));
  const setChecked = (c: Record<string, boolean>) => {
    setCheckedState(c);
    Storage.setItem(tickKey(pujaIcon), JSON.stringify(c)).catch(() => {});
  };
  const [sheet, setSheet] = useState(false);
  const ready = list.filter((i) => checked[i.id]).length;
  const must = list.filter((i) => !i.optional);
  const opt = list.filter((i) => i.optional);
  const mustReady = must.filter((i) => checked[i.id]).length;
  const left = must.length - mustReady;
  const allReady = left === 0;
  const [openErr, setOpenErr] = useState('');

  // What to search for in a shop, and the list for WhatsApp (only items not yet ticked).
  const query = `${PUJA_EN[pujaIcon]} puja samagri`;
  const needed = list.filter((i) => !checked[i.id]);
  const waList = [
    `🙏 ${pujaName} की सामग्री (${needed.length})`,
    ...needed.map((i, n) => `${n + 1}. ${i.name} – ${i.qty}${i.optional ? ' (वैकल्पिक)' : ''}`),
    '',
    'PanditJii AI से',
  ].join('\n');

  const openShop = async (s: (typeof SHOPS)[number]) => {
    try {
      setOpenErr('');
      await Linking.openURL(s.url(query, waList));
      setSheet(false);
    } catch {
      setOpenErr(t('{name} नहीं खुल पाया। इंटरनेट देखें और फिर कोशिश करें।', { name: t(s.name) }));
    }
  };

  const row = (it: (typeof list)[number]) => {
    const on = !!checked[it.id];
    const where = it.stages.map((n) => stages[n - 1].name).join(' · ');
    return (
      <Pressable
        key={it.id}
        onPress={() => setChecked({ ...checked, [it.id]: !on })}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        style={styles.row}
      >
        <View style={[styles.box, { backgroundColor: on ? colors.samagriTick : colors.white }]}>
          {on && <Text style={{ color: colors.white, fontSize: 15, fontWeight: '700' }}>✓</Text>}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: colors.ink }}>{it.name}</Text>
            <Text style={styles.qty}>{it.qty}</Text>
          </View>
          <Text style={styles.where}>
            <Text style={{ fontWeight: '700' }}>{t('चरण {n}', { n: it.stages.join(', ') })}</Text> · {where}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <BackButton onPress={onBack} dark={false} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <PujaIcon id={pujaIcon} size={52} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.h2}>{t(pujaName)}</Text>
            <Text style={{ fontSize: 15, color: '#166534' }}>
              {t('{n} सामग्री · {s} चरण · {r}/{n} तैयार', { n: list.length, s: stages.length, r: ready })}
            </Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {(['samagri', 'vidhi'] as Tab[]).map((tb) => (
            <Pressable
              key={tb}
              onPress={() => setTab(tb)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === tb }}
              style={[styles.tab, tab === tb && styles.tabOn]}
            >
              <Text style={[styles.tabText, tab === tb && { color: colors.white }]}>
                {tb === 'samagri' ? t('सामग्री ({n})', { n: list.length }) : t('विधि ({n} चरण)', { n: stages.length })}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === 'samagri' ? (
          <View style={{ gap: 10 }}>
            <Pressable onPress={() => setSheet(true)} accessibilityRole="button" style={styles.buyAll}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: colors.white }}>{t('पूरी सामग्री एक साथ मँगाएँ')}</Text>
                <Text style={{ fontSize: 13, color: '#BBF7D0' }}>{t('Blinkit, Zepto, Amazon या WhatsApp')}</Text>
              </View>
              <View style={styles.buyPill}><Text style={{ fontSize: 14, fontWeight: '700', color: colors.deepMaroon }}>{t('सब खरीदें')}</Text></View>
            </Pressable>
            <View style={styles.progress}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#166534' }}>{allReady ? `✓ ${t('सारी ज़रूरी सामग्री तैयार')}` : t('जो सामग्री मिल गई, उस पर टिक करें')}</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#166534' }}>{mustReady} / {must.length}</Text>
              </View>
              <View style={styles.track}><View style={[styles.fill, { width: `${must.length ? (mustReady / must.length) * 100 : 100}%` }]} /></View>
            </View>
            <Text style={styles.section}>{t('ज़रूरी सामग्री ({n})', { n: must.length })}</Text>
            {must.map(row)}
            {opt.length > 0 && (
              <>
                <Text style={styles.section}>{t('वैकल्पिक · हो तो अच्छा ({n})', { n: opt.length })}</Text>
                {opt.map(row)}
              </>
            )}
            <Text style={styles.sample}>{t('नमूना सूची · धार्मिक टीम द्वारा जाँच बाकी')}</Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {stages.map((st, i) => {
              const uniq = [...new Set(st.items)];
              return (
                <View key={st.name + i} style={styles.stage}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={styles.num}><Text style={{ color: colors.white, fontWeight: '700' }}>{i + 1}</Text></View>
                    <Text style={styles.stageName}>{st.name}</Text>
                  </View>
                  <Text style={styles.stageDo}>{fillStageText(st.do, userName, gotra)}</Text>
                  {st.mantra && (
                    <View style={styles.mantra}>
                      <Text style={{ fontSize: 17, fontWeight: '700', color: colors.maroon }}>{st.mantra}</Text>
                      <Text style={{ fontSize: 13, color: colors.muted }}>{st.roman}</Text>
                    </View>
                  )}
                  {uniq.length > 0 && (
                    <View style={styles.chips}>
                      {uniq.map((id) => (
                        <Text key={id} style={[styles.chip, checked[id] && styles.chipOn]}>
                          {checked[id] ? '✓ ' : ''}{ITEMS[id].name.split(' (')[0]}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
            <Text style={styles.sample}>{t('नमूना विधि · धार्मिक टीम द्वारा जाँच बाकी')}</Text>
          </View>
        )}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        {!allReady && <Text style={styles.leftNote}>{t('{n} ज़रूरी सामग्री पर टिक बाकी है · बिना टिक किए भी पूजा शुरू कर सकते हैं', { n: left })}</Text>}
        <BigButton label={allReady ? `✓ ${t('सारी सामग्री तैयार · पूजा शुरू करें')}` : t('पूजा शुरू करें')} onPress={onBuy} />
      </SafeAreaView>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <View style={styles.dim}>
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 19, fontWeight: '700', color: colors.ink }}>{t('कहाँ से मँगाएँ?')}</Text>
              <Pressable onPress={() => setSheet(false)} accessibilityRole="button" style={styles.close}>
                <Text style={{ fontSize: 14, color: colors.ink }}>{t('बंद करें')}</Text>
              </Pressable>
            </View>
            <View style={styles.kit}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.todayText }}>{t('PanditJii सामग्री किट')}</Text>
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.todayText }}>{t('जल्द आ रहा है')}</Text>
            </View>
            <Text style={{ fontSize: 13, color: colors.muted }}>{t('“{q}” खोजेंगे · WhatsApp पर {n} सामग्री की सूची जाएगी', { q: query, n: needed.length })}</Text>
            {openErr !== '' && <Text style={{ fontSize: 13, color: '#B91C1C' }}>{openErr}</Text>}
            {SHOPS.map((s) => (
              <Pressable key={s.name} onPress={() => openShop(s)} accessibilityRole="link" accessibilityLabel={t('{name} खोलें', { name: t(s.name) })} style={styles.shop}>
                <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: s.color }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{t(s.name)}</Text>
                  <Text style={{ fontSize: 12, color: colors.muted }}>{t(s.sub)}</Text>
                </View>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#C2410C' }}>{t('खोलें')} ↗</Text>
              </Pressable>
            ))}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  progress: { backgroundColor: '#F0FDF4', borderRadius: 14, padding: 12, gap: 8, borderWidth: 1, borderColor: '#BBF7D0' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#DCFCE7', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: '#16A34A' },
  leftNote: { fontSize: 12.5, color: '#57534E', textAlign: 'center', marginBottom: 6 },
  root: { flex: 1, backgroundColor: colors.samagriBg },
  h2: { fontSize: 22, fontWeight: '700', color: colors.samagri },
  tabs: { flexDirection: 'row', gap: 8, backgroundColor: colors.samagriBg, paddingVertical: 6 },
  tab: { flex: 1, minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1.5, borderColor: '#BBF7D0' },
  tabOn: { backgroundColor: colors.samagri, borderColor: colors.samagri },
  tabText: { fontSize: 15, fontWeight: '700', color: colors.samagri },
  buyAll: { backgroundColor: colors.samagri, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  buyPill: { backgroundColor: colors.gold, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  section: { fontSize: 15, fontWeight: '700', color: colors.samagri, marginTop: 6 },
  row: { backgroundColor: colors.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.samagriTick, alignItems: 'center', justifyContent: 'center' },
  qty: { fontSize: 13, fontWeight: '600', color: '#166534' },
  where: { fontSize: 12.5, lineHeight: 18, color: colors.muted },
  sample: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 4 },
  stage: { backgroundColor: colors.white, borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: '#DCFCE7' },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.samagri, alignItems: 'center', justifyContent: 'center' },
  stageName: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.ink },
  stageDo: { fontSize: 15, lineHeight: 23, color: '#44403C' },
  mantra: { backgroundColor: colors.today, borderRadius: 12, padding: 10, gap: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { fontSize: 12.5, color: colors.samagri, backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, overflow: 'hidden' },
  chipOn: { backgroundColor: '#DCFCE7' },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: '#BBF7D0' },
  dim: { flex: 1, backgroundColor: 'rgba(20,20,20,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  close: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#F5F5F4' },
  kit: { padding: 14, borderRadius: 14, backgroundColor: colors.today, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shop: { padding: 14, borderRadius: 14, backgroundColor: '#FAFAF9', borderWidth: 1, borderColor: '#E7E5E4', flexDirection: 'row', alignItems: 'center', gap: 12 },
});
