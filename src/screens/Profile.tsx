import { useMemo, useState } from 'react';
import { Storage } from 'expo-sqlite/kv-store';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav, { type Tab } from '../components/BottomNav';
import { LANGUAGES, type GotraChoice } from '../data';
import { CITIES } from '../panchang';
import { colors } from '../theme';
import type { Settings } from '../settings';
import { upcomingVratDays, type RemindResult } from '../reminders';
import { liveStreak, type JaapState } from '../jaapStore';
import { MANTRAS } from './Jaap';
import { PageBack } from '../components/ui';
import { useT } from '../i18n';

const MONTHS = ['जन.', 'फ़र.', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग.', 'सित.', 'अक्टू.', 'नव.', 'दिस.'];
const istDate = (d: Date, tr: (hi: string) => string) => { const t = new Date(d.getTime() + 330 * 60000); return `${t.getUTCDate()} ${tr(MONTHS[t.getUTCMonth()])}`; };
const num = (n: number) => n.toLocaleString('en-IN');

// Avatar colours the user can cycle through by tapping the avatar (saved on the phone).
const AVATAR_COLORS = [
  { bg: '#FED7AA', fg: '#9A3412' },
  { bg: '#FDE68A', fg: '#854D0E' },
  { bg: '#BBF7D0', fg: '#166534' },
  { bg: '#BFDBFE', fg: '#1E40AF' },
  { bg: '#FBCFE8', fg: '#9D174D' },
  { bg: '#DDD6FE', fg: '#5B21B6' },
];
const loadColor = () => { try { return Number(Storage.getItemSync('avatar-color') ?? 0) % AVATAR_COLORS.length; } catch { return 0; } };

// Achievements: unlocked from what the user has already done.
type Badge = { id: string; icon: string; title: string; need: string; have: number; goal: number };
function badgesFor(doneCount: number, jaap: JaapState): Badge[] {
  return [
    { id: 'puja1', icon: '🙏', title: 'पहली पूजा', need: 'एक पूजा पूरी करें', have: doneCount, goal: 1 },
    { id: 'puja5', icon: '🪔', title: '5 पूजाएँ', need: '5 पूजाएँ पूरी करें', have: doneCount, goal: 5 },
    { id: 'mala1', icon: '📿', title: 'पहली माला', need: '108 जाप की एक माला पूरी करें', have: jaap.malas, goal: 1 },
    { id: 'jaap1008', icon: '🕉️', title: '1008 जाप', need: 'कुल 1008 जाप करें', have: jaap.total, goal: 1008 },
    { id: 'streak7', icon: '🔥', title: '7 दिन का क्रम', need: 'लगातार 7 दिन जाप करें', have: jaap.best, goal: 7 },
    { id: 'streak21', icon: '🏆', title: '21 दिन का क्रम', need: 'लगातार 21 दिन जाप करें', have: jaap.best, goal: 21 },
  ];
}

type Props = {
  name: string;
  gotra: GotraChoice | null;
  lang: string;
  doneCount: number;
  onLang: (id: string) => void;
  onEditGotra: () => void;
  onBhavishya: () => void;
  birthText: string | null;
  onLogout: () => void;
  onTab: (t: Tab) => void;
  settings: Settings;
  onSettings: (s: Settings) => void;
  remindStatus: RemindResult | null;
  jaap: JaapState;
  onJaap: () => void;
  onAskRemind: () => void;
  onBack: () => void;
  onName: (name: string) => void;
  phone: string | null;
};

export default function Profile({ name, gotra, lang, doneCount, onLang, onEditGotra, onBhavishya, birthText, onLogout, onTab, settings, onSettings, remindStatus, jaap, onJaap, onAskRemind, onBack, onName, phone }: Props) {
  const t = useT();
  const [color, setColor] = useState(loadColor);
  const [nameSheet, setNameSheet] = useState(false);
  const [draft, setDraft] = useState('');
  const [badge, setBadge] = useState<string | null>(null);
  const av = AVATAR_COLORS[color];
  const nextColor = () => { const c = (color + 1) % AVATAR_COLORS.length; setColor(c); Storage.setItem('avatar-color', String(c)).catch(() => {}); };
  const plainName = name.replace(/\s*जी$/, '');
  const openName = () => { setDraft(plainName); setNameSheet(true); };
  const saveName = () => { const n = draft.trim(); if (n.length >= 2) { onName(n); setNameSheet(false); } };
  const [langSheet, setLangSheet] = useState(false);
  const [citySheet, setCitySheet] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [confirmOut, setConfirmOut] = useState(false);
  const l = LANGUAGES.find((x) => x.id === lang) ?? LANGUAGES[0];
  const set = (patch: Partial<Settings>) => onSettings({ ...settings, ...patch });

  // The next reminder, for the user's city (recomputed when the city changes).
  // settings.city is not read here, but the panchang uses that city, so a new city must recompute.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const next = useMemo(() => (settings.remind ? upcomingVratDays(new Date(), 45, 1)[0] ?? null : null), [settings.remind, settings.city]);
  const remindSub = !settings.remind
    ? t('एकादशी, पूर्णिमा, प्रदोष और त्योहार से एक शाम पहले')
    : remindStatus === 'ask'
      ? t('सूचना की अनुमति चाहिए। यहाँ दबाएँ, फ़ोन अनुमति पूछेगा।')
      : remindStatus === 'denied'
      ? t('सूचना की अनुमति नहीं मिली। फ़ोन की सेटिंग में PanditJii AI के लिए Notifications चालू करें।')
      : next
        ? t('अगली याद: {date}, शाम 7 बजे · कल {title}', { date: istDate(next.remindAt, t), title: next.titles[0] })
        : t('हर व्रत और त्योहार से एक शाम पहले, शाम 7 बजे');

  const cq = cityQuery.trim().toLowerCase();
  const cities = cq ? CITIES.filter((c) => c.name.includes(cq) || (c.en ?? '').toLowerCase().includes(cq)) : CITIES;

  const streak = liveStreak(jaap);
  const inMala = jaap.total % 108;
  const badges = badgesFor(doneCount, jaap);
  const won = badges.filter((b) => b.have >= b.goal).length;
  const sel = badges.find((b) => b.id === badge) ?? null;
  const mantra = MANTRAS.find((m) => m.id === jaap.mantra) ?? MANTRAS[0];

  const gotraText =
    !gotra || gotra.how === 'skipped' ? t('नहीं बताया (संकल्प में कश्यप)') : gotra.how === 'default' ? t('{name} (गोत्र न पता होने पर)', { name: gotra.name }) : gotra.name;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <PageBack onPress={onBack} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.maroon }}>{t('मेरी प्रोफ़ाइल')}</Text>
        </View>
        <View style={styles.top}>
          <Pressable onPress={nextColor} accessibilityRole="button" accessibilityLabel={t('फ़ोटो का रंग बदलें')} style={({ pressed }) => [styles.avatar, { backgroundColor: av.bg, transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
            <Text style={[styles.avatarText, { color: av.fg }]}>{plainName.charAt(0).toUpperCase()}</Text>
            <View style={styles.avatarDot}><Text style={styles.avatarDotText}>🎨</Text></View>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.h1} numberOfLines={1}>{name}</Text>
            <Text style={styles.sub}>{phone ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : t('डेमो खाता · जानकारी सिर्फ़ इसी फ़ोन पर')}</Text>
          </View>
          <Pressable onPress={openName} accessibilityRole="button" accessibilityLabel={t('नाम बदलें')} hitSlop={8} style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.7 }]}>
            <Text style={styles.editText}>✎</Text>
          </Pressable>
        </View>

        <View style={styles.sadhana}>
          <Text style={styles.sadhanaTitle}>{t('🪔 मेरी साधना')}</Text>
          <View style={styles.tiles}>
            <Tile icon="🙏" n={num(doneCount)} label={t('पूजाएँ पूरी')} onPress={() => onTab('mine')} />
            <Tile icon="📿" n={num(jaap.total)} label={t('कुल जाप · {n} माला', { n: num(jaap.malas) })} onPress={onJaap} />
            <Tile icon="🔥" n={num(streak)} label={t('दिन लगातार जाप')} onPress={onJaap} />
            <Tile icon="🏆" n={num(jaap.best)} label={t('सबसे लंबा क्रम (दिन)')} onPress={onJaap} />
          </View>
          <View style={styles.malaBox} accessible accessibilityLabel={t('अगली माला: {a} / 108', { a: inMala })}>
            <View style={styles.malaHead}>
              <Text style={styles.malaLabel}>{t('अगली माला')}</Text>
              <Text style={styles.malaNum}>{inMala} / 108</Text>
            </View>
            <View style={styles.malaTrack}><View style={[styles.malaFill, { width: `${Math.max(2, (inMala / 108) * 100)}%` }]} /></View>
            <Text style={styles.malaHint}>{t('{n} जाप और, फिर माला पूरी', { n: 108 - inMala })}</Text>
          </View>
          <Pressable onPress={onJaap} accessibilityRole="button" style={styles.mantraRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.mantraLabel}>{jaap.total > 0 ? t('आपका मंत्र') : t('जाप शुरू करें')}</Text>
              <Text style={styles.mantraText} numberOfLines={1}>{mantra.text}</Text>
            </View>
            <Text style={styles.mantraGo}>{jaap.today > 0 ? t('आज {n} ›', { n: num(jaap.today) }) : t('जाप करें ›')}</Text>
          </Pressable>
        </View>

        <View style={styles.badgeHead}>
          <Text style={styles.section}>{t('मेरी उपलब्धियाँ')}</Text>
          <Text style={styles.badgeCount}>{won} / {badges.length}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 4 }}>
          {badges.map((b) => {
            const ok = b.have >= b.goal;
            const on = b.id === badge;
            return (
              <Pressable key={b.id} onPress={() => setBadge(on ? null : b.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${t(b.title)}, ${ok ? t('मिल गई') : t('अभी बाकी')}`} style={({ pressed }) => [styles.badge, ok ? styles.badgeOk : styles.badgeLocked, on && styles.badgeOn, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Text style={[styles.badgeIcon, !ok && { opacity: 0.35 }]}>{b.icon}</Text>
                {!ok && <Text style={styles.lock}>🔒</Text>}
                <Text style={[styles.badgeTitle, !ok && { color: colors.muted }]} numberOfLines={2}>{t(b.title)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {sel && (
          <View style={styles.badgeCard}>
            <Text style={styles.badgeCardTitle}>{sel.icon}  {t(sel.title)}</Text>
            {sel.have >= sel.goal ? (
              <Text style={styles.badgeCardText}>{t('✓ यह उपलब्धि आपको मिल गई है।')}</Text>
            ) : (
              <>
                <Text style={styles.badgeCardText}>{t(sel.need)}</Text>
                <View style={[styles.malaTrack, { backgroundColor: '#FDE7CF' }]}><View style={[styles.malaFill, { width: `${Math.max(3, Math.min(100, (sel.have / sel.goal) * 100))}%` }]} /></View>
                <Text style={styles.badgeCardText}>{num(Math.min(sel.have, sel.goal))} / {num(sel.goal)}</Text>
              </>
            )}
          </View>
        )}

        <Text style={styles.section}>{t('मेरी जानकारी')}</Text>
        <View style={styles.group}>
          <Row label={t('गोत्र')} value={gotraText} onPress={onEditGotra} action={t('बदलें')} />
          <Row label={t('जन्म विवरण (मेरा भविष्य)')} value={birthText ?? t('अभी नहीं बताया')} onPress={onBhavishya} action={birthText ? t('देखें') : t('बताएँ')} />
          <Row label={t('भाषा')} value={`${l.native} · ${l.en}`} onPress={() => setLangSheet(true)} action={t('बदलें')} />
          <Row label={t('शहर (पंचांग, मुहूर्त और याद के लिए)')} value={settings.city} onPress={() => { setCityQuery(''); setCitySheet(true); }} action={t('बदलें')} />
        </View>

        <Text style={styles.section}>{t('सेटिंग')}</Text>
        <View style={styles.group}>
          <Toggle label={t('व्रत और त्योहार याद दिलाएँ')} sub={remindSub} on={settings.remind} set={(v) => set({ remind: v })} onPress={remindStatus === 'ask' ? onAskRemind : undefined} />
          <Toggle
            label={t('पंडित जी की आवाज़')}
            sub={settings.voice ? t('गोत्र और पूजा की शुरुआत पर पंडित जी बोलकर बताएँ') : t('बंद: पंडित जी की बात लिखी हुई दिखेगी। “मंत्र सुनें” बटन फिर भी चलेंगे।')}
            on={settings.voice}
            set={(v) => set({ voice: v })}
          />
        </View>

        <Text style={styles.section}>{t('जानकारी')}</Text>
        <View style={styles.group}>
          <Row label={t('पंडित जी के बारे में')} value={t('पंडित जी एक AI सहायक हैं। विधि और मंत्र धार्मिक टीम द्वारा जाँचे जाते हैं।')} />
          <Row label={t('मदद')} value={t('WhatsApp पर हमसे बात करें')} action={t('जल्द')} />
        </View>

        <Pressable onPress={() => setConfirmOut(true)} accessibilityRole="button" style={styles.logout}>
          <Text style={styles.logoutText}>{t('लॉग आउट')}</Text>
        </Pressable>
      </ScrollView>
      <BottomNav active="profile" onTab={onTab} />

      <Modal visible={nameSheet} transparent animationType="slide" onRequestClose={() => setNameSheet(false)}>
        <Pressable style={styles.dim} onPress={() => setNameSheet(false)}>
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <Pressable onPress={() => {}} style={{ gap: 12 }}>
              <Text style={styles.sheetTitle}>{t('अपना नाम बदलें')}</Text>
              <TextInput value={draft} onChangeText={setDraft} autoFocus placeholder={t('जैसे रमेश शर्मा')} placeholderTextColor="#A8937E" style={styles.nameInput} accessibilityLabel={t('पूरा नाम')} onSubmitEditing={saveName} returnKeyType="done" />
              <Text style={styles.label}>{t('पंडित जी संकल्प और बातचीत में यही नाम लेंगे।')}</Text>
              <Pressable onPress={saveName} disabled={draft.trim().length < 2} accessibilityRole="button" style={[styles.saveBtn, draft.trim().length < 2 && { opacity: 0.5 }]}>
                <Text style={styles.saveText}>{t('सेव करें')}</Text>
              </Pressable>
            </Pressable>
          </SafeAreaView>
        </Pressable>
      </Modal>

      <Modal visible={langSheet} transparent animationType="slide" onRequestClose={() => setLangSheet(false)}>
        <Pressable style={styles.dim} onPress={() => setLangSheet(false)}>
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            <Text style={styles.sheetTitle}>{t('भाषा चुनें · Choose language')}</Text>
            <View style={styles.langGrid}>
              {LANGUAGES.map((x) => {
                const on = x.id === lang;
                return (
                  <Pressable key={x.id} onPress={() => { onLang(x.id); setLangSheet(false); }} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.lang, on && styles.langOn]}>
                    <Text style={[styles.langNative, on && { color: colors.white }]}>{x.native}</Text>
                    <Text style={[styles.langEn, on && { color: '#FFEDD5' }]}>{x.en}</Text>
                  </Pressable>
                );
              })}
            </View>
          </SafeAreaView>
        </Pressable>
      </Modal>

      <Modal visible={citySheet} transparent animationType="slide" onRequestClose={() => setCitySheet(false)}>
        <View style={styles.dim}>
          <Pressable style={{ flex: 1 }} onPress={() => setCitySheet(false)} accessibilityLabel={t('बंद करें')} />
          <SafeAreaView edges={['bottom']} style={[styles.sheet, { maxHeight: '80%' }]}>
            <Text style={styles.sheetTitle}>{t('अपना शहर चुनें')}</Text>
            <Text style={styles.sub}>{t('सूर्योदय, राहु काल, मुहूर्त और याद का समय इसी शहर से निकलेगा। आपका शहर नहीं है तो सबसे पास का चुनें।')}</Text>
            <TextInput
              value={cityQuery}
              onChangeText={setCityQuery}
              placeholder={t('शहर खोजें · Search city')}
              placeholderTextColor="#A8A29E"
              style={styles.search}
              accessibilityLabel={t('शहर खोजें')}
            />
            <ScrollView contentContainerStyle={styles.cityGrid} keyboardShouldPersistTaps="handled">
              {cities.map((c) => {
                const on = c.name === settings.city;
                return (
                  <Pressable key={c.name} onPress={() => { set({ city: c.name }); setCitySheet(false); }} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.cityChip, on && styles.langOn]}>
                    <Text style={[styles.cityName, on && { color: colors.white }]}>{c.name}</Text>
                    <Text style={[styles.langEn, on && { color: '#FFEDD5' }]}>{c.en}</Text>
                  </Pressable>
                );
              })}
              {cities.length === 0 && <Text style={styles.sub}>{t('यह शहर सूची में नहीं है। सबसे पास का शहर चुनें।')}</Text>}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal visible={confirmOut} transparent animationType="fade" onRequestClose={() => setConfirmOut(false)}>
        <View style={[styles.dim, { justifyContent: 'center', padding: 28 }]}>
          <View style={styles.confirm}>
            <Text style={styles.sheetTitle}>{t('लॉग आउट करें?')}</Text>
            <Text style={styles.sub}>{t('आपकी अधूरी पूजा सुरक्षित रहेगी।')}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <Pressable onPress={() => setConfirmOut(false)} accessibilityRole="button" style={[styles.cBtn, { backgroundColor: '#F5F5F4' }]}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: colors.ink }}>{t('रहने दें')}</Text>
              </Pressable>
              <Pressable onPress={() => { setConfirmOut(false); onLogout(); }} accessibilityRole="button" style={[styles.cBtn, { backgroundColor: '#B91C1C' }]}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: colors.white }}>{t('लॉग आउट')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Row({ label, value, onPress, action }: { label: string; value: string; onPress?: () => void; action?: string }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {action && <Text style={styles.action}>{action}</Text>}
    </Pressable>
  );
}
function Toggle({ label, sub, on, set, onPress }: { label: string; sub: string; on: boolean; set: (v: boolean) => void; onPress?: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={{ flex: 1, gap: 2 }}>
        <Text style={styles.value}>{label}</Text>
        <Text style={[styles.label, onPress && styles.askText]}>{sub}</Text>
      </Pressable>
      <Switch value={on} onValueChange={set} trackColor={{ true: '#FDBA74', false: '#E7E5E4' }} thumbColor={on ? colors.buy : '#FAFAF9'} accessibilityLabel={label} />
    </View>
  );
}

function Tile({ icon, n, label, onPress }: { icon: string; n: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${n} ${label}`} style={({ pressed }) => [styles.tile, pressed && { backgroundColor: 'rgba(255,237,213,0.18)', transform: [{ scale: 0.97 }] }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.tileIcon}>{icon}</Text>
        <Text style={styles.tileGo}>›</Text>
      </View>
      <Text style={styles.tileNum}>{n}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatarDot: { position: 'absolute', right: -4, bottom: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  avatarDotText: { fontSize: 12 },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFEDD5', alignItems: 'center', justifyContent: 'center' },
  editText: { fontSize: 18, color: colors.maroon },
  tileGo: { fontSize: 20, color: '#FCD34D', opacity: 0.8 },
  malaBox: { backgroundColor: 'rgba(255,237,213,0.08)', borderRadius: 12, padding: 12, gap: 6, borderWidth: 1, borderColor: 'rgba(212,162,76,0.35)' },
  malaHead: { flexDirection: 'row', justifyContent: 'space-between' },
  malaLabel: { fontSize: 14, fontWeight: '700', color: '#FDE68A' },
  malaNum: { fontSize: 14, fontWeight: '700', color: '#FFEDD5' },
  malaTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,237,213,0.15)', overflow: 'hidden' },
  malaFill: { height: 8, borderRadius: 4, backgroundColor: '#F59E0B' },
  malaHint: { fontSize: 12, color: 'rgba(255,237,213,0.75)' },
  badgeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badgeCount: { fontSize: 13, fontWeight: '700', color: colors.saffron },
  badge: { width: 92, minHeight: 104, borderRadius: 16, padding: 10, alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1.5 },
  badgeOk: { backgroundColor: '#FFF7ED', borderColor: '#F59E0B' },
  badgeLocked: { backgroundColor: '#F5F5F4', borderColor: '#E7E5E4' },
  badgeOn: { borderColor: colors.saffron, borderWidth: 2.5 },
  badgeIcon: { fontSize: 30 },
  lock: { position: 'absolute', top: 6, right: 8, fontSize: 12 },
  badgeTitle: { fontSize: 12, fontWeight: '700', color: colors.maroon, textAlign: 'center' },
  badgeCard: { backgroundColor: colors.white, borderRadius: 14, padding: 14, gap: 8, borderWidth: 1, borderColor: colors.line },
  badgeCardTitle: { fontSize: 16, fontWeight: '700', color: colors.maroon },
  badgeCardText: { fontSize: 13.5, color: colors.ink },
  nameInput: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 14, minHeight: 50, fontSize: 17, color: colors.ink, backgroundColor: '#FFFBF5' },
  saveBtn: { backgroundColor: colors.saffron, borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '700', color: colors.white },
  sadhana: { backgroundColor: '#3B1510', borderRadius: 18, padding: 14, gap: 12, borderWidth: 1.5, borderColor: '#D4A24C' },
  sadhanaTitle: { fontSize: 17, fontWeight: '800', color: '#FCD34D' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '48%', flexGrow: 1, backgroundColor: 'rgba(255,237,213,0.08)', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'rgba(212,162,76,0.35)' },
  tileIcon: { fontSize: 18 },
  tileNum: { fontSize: 24, fontWeight: '800', color: '#FFF7ED', marginTop: 2 },
  tileLabel: { fontSize: 12.5, color: '#FED7AA' },
  mantraRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF7ED', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: 52 },
  mantraLabel: { fontSize: 12, color: '#9A3412' },
  mantraText: { fontSize: 16, fontWeight: '700', color: colors.maroon },
  mantraGo: { fontSize: 14, fontWeight: '800', color: '#C2410C' },
  search: { minHeight: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, paddingHorizontal: 14, fontSize: 16, color: colors.ink },
  cityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 8 },
  cityChip: { width: '31%', flexGrow: 1, minHeight: 56, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cityName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  root: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: colors.line },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FED7AA', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: '#9A3412' },
  h1: { fontSize: 20, fontWeight: '700', color: colors.maroon },
  sub: { fontSize: 13, color: colors.muted },
  section: { fontSize: 14, fontWeight: '700', color: colors.muted, marginBottom: -6 },
  group: { backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#FFF1E0' },
  label: { fontSize: 12.5, color: colors.muted },
  value: { fontSize: 15.5, fontWeight: '600', color: colors.ink },
  askText: { color: '#C2410C', fontWeight: '700' },
  action: { fontSize: 13.5, fontWeight: '700', color: '#C2410C' },
  logout: { minHeight: 50, borderRadius: 14, borderWidth: 1.5, borderColor: '#FCA5A5', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  logoutText: { fontSize: 16, fontWeight: '700', color: '#B91C1C' },
  dim: { flex: 1, backgroundColor: 'rgba(20,20,20,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 14 },
  sheetTitle: { fontSize: 19, fontWeight: '700', color: colors.ink },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lang: { width: '23%', flexGrow: 1, minHeight: 60, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  langOn: { backgroundColor: colors.saffron, borderColor: colors.saffron },
  langNative: { fontSize: 16, fontWeight: '700', color: colors.ink },
  langEn: { fontSize: 11, color: colors.muted },
  confirm: { backgroundColor: colors.white, borderRadius: 20, padding: 20, gap: 6 },
  cBtn: { flex: 1, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
