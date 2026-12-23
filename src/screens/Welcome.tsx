import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { LANGUAGES } from '../data';
import { CITIES, DEFAULT_PLACE } from '../panchang';
import { colors } from '../theme';
import { PanditAvatar } from '../components/ui';
import { useT } from '../i18n';

/** What a new account gives the app: the name Pandit ji uses, the city for panchang times,
 *  and (optional) the birth date for मेरा भविष्य and a mobile number for reminders. */
export type SignupInfo = { name: string; phone: string; city: string; dob: { d: number; m: number; y: number } | null };
type Props = { lang: string; onLang: (id: string) => void; onContinue: (info?: SignupInfo) => void };
type Mode = 'login' | 'signup';

// DEMO login screen. No sign-in service is connected yet: every button just moves on.
// The password is checked on screen and never saved anywhere. Real sign-in (email,
// Google, Microsoft, Facebook) needs an auth service such as Firebase Auth or Supabase.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/; // Indian mobile, 10 digits

function validDate(d: number, m: number, y: number) {
  const now = new Date();
  if (!(y >= 1900 && y <= now.getFullYear() && m >= 1 && m <= 12 && d >= 1)) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getDate() === d && dt <= now;
}

export default function Welcome({ lang, onLang, onContinue }: Props) {
  const t = useT();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(DEFAULT_PLACE.name);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityQ, setCityQ] = useState('');
  const [dd, setDd] = useState('');
  const [mo, setMo] = useState('');
  const [yy, setYy] = useState('');
  const [agree, setAgree] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const cur = LANGUAGES.find((l) => l.id === lang) ?? LANGUAGES[0];

  const toggleLang = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(!open);
  };
  const pick = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onLang(id);
    setOpen(false);
  };
  const switchMode = (m: Mode) => { setMode(m); setErr(''); setPass(''); setPass2(''); setCityOpen(false); };
  const place = CITIES.find((c) => c.name === city) ?? DEFAULT_PLACE;
  const q = cityQ.trim().toLowerCase();
  const cityList = q ? CITIES.filter((c) => c.name.includes(cityQ.trim()) || (c.en ?? '').toLowerCase().includes(q)) : CITIES;
  const cityLabel = (c: typeof place) => (lang === 'hi' || !c.en ? c.name : `${c.en} · ${c.name}`);

  const submit = () => {
    if (mode === 'signup' && name.trim().length < 2) return setErr('अपना नाम लिखें');
    if (mode === 'signup' && phone && !PHONE_RE.test(phone)) return setErr('10 अंकों का सही मोबाइल नंबर लिखें, या खाली छोड़ दें');
    if (!EMAIL_RE.test(email.trim())) return setErr('सही ईमेल लिखें, जैसे naam@gmail.com');
    if (pass.length < 8) return setErr('पासवर्ड कम से कम 8 अक्षर का हो');
    if (mode === 'login') { setErr(''); setPass(''); return onContinue(); }
    if (pass !== pass2) return setErr('दोनों पासवर्ड एक जैसे नहीं हैं');
    const anyDate = dd || mo || yy;
    const d = Number(dd), m = Number(mo), y = Number(yy);
    if (anyDate && !validDate(d, m, y)) return setErr('जन्म तिथि सही लिखें, जैसे 15 / 08 / 1990');
    if (!agree) return setErr('आगे बढ़ने के लिए नियम और गोपनीयता नीति से सहमति दें');
    setErr('');
    setPass('');
    setPass2('');
    onContinue({ name: name.trim(), phone: phone.trim(), city, dob: anyDate ? { d, m, y } : null });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* language: a small button in the corner, opens a list */}
          <View style={styles.langBar}>
            <Pressable onPress={toggleLang} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={t('भाषा: {lang}. बदलने के लिए टैप करें', { lang: cur.native })} style={[styles.langPill, open && { borderColor: colors.saffron }]}>
              <GlobeIcon />
              <Text style={styles.langPillText}>{cur.native}</Text>
              <Text style={[styles.chev, open && { transform: [{ rotate: '180deg' }] }]}>⌄</Text>
            </Pressable>
            {open && (
              <View style={styles.menu}>
                {LANGUAGES.map((l) => {
                  const on = l.id === lang;
                  return (
                    <Pressable
                      key={l.id}
                      onPress={() => pick(l.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      style={({ pressed }) => [styles.dropRow, on && styles.dropRowOn, pressed && { opacity: 0.7 }]}
                    >
                      <Text style={[styles.rowNative, on && { color: colors.saffron }]}>{l.native}</Text>
                      <Text style={styles.rowEn}>{l.en}</Text>
                      <View style={{ flex: 1 }} />
                      {on && <Text style={styles.tick}>✓</Text>}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.top}>
            <PanditAvatar size={76} />
            <Text style={styles.title}>PanditJii AI</Text>
            <Text style={styles.sub}>{t('घर बैठे, विधि सहित पूजा')}</Text>
          </View>

          {/* login / sign up */}
          <View style={styles.card}>
            <View style={styles.seg}>
              {(['login', 'signup'] as Mode[]).map((m) => (
                <Pressable key={m} onPress={() => switchMode(m)} accessibilityRole="tab" accessibilityState={{ selected: mode === m }} style={[styles.segBtn, mode === m && styles.segOn]}>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.segText, mode === m && { color: colors.white }]}>{m === 'login' ? t('लॉग इन') : t('नया खाता बनाएँ')}</Text>
                </Pressable>
              ))}
            </View>

            {mode === 'signup' && (
              <>
                <Text style={styles.fieldLabel}>{t('पूरा नाम')}</Text>
                <TextInput
                  value={name}
                  onChangeText={(v) => { setName(v); setErr(''); }}
                  placeholder={t('जैसे रमेश शर्मा')}
                  placeholderTextColor="#A8937E"
                  autoComplete="name"
                  textContentType="name"
                  style={styles.input}
                  accessibilityLabel={t('पूरा नाम')}
                />
                <Text style={styles.fieldLabel}>{t('मोबाइल नंबर')} <Text style={styles.opt}>{t('(ज़रूरी नहीं)')}</Text></Text>
                <View style={styles.passRow}>
                  <Text style={styles.prefix}>+91</Text>
                  <TextInput
                    value={phone}
                    onChangeText={(v) => { setPhone(v.replace(/\D/g, '').slice(0, 10)); setErr(''); }}
                    placeholder="98765 43210"
                    placeholderTextColor="#A8937E"
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    textContentType="telephoneNumber"
                    style={[styles.input, { flex: 1, borderWidth: 0, paddingLeft: 4 }]}
                    accessibilityLabel={t('मोबाइल नंबर')}
                  />
                </View>
                <Text style={styles.hint}>{t('पूजा और व्रत की याद WhatsApp पर पाने के लिए')}</Text>
              </>
            )}

            <Text style={styles.fieldLabel}>{t('ईमेल')}</Text>
            <TextInput
              value={email}
              onChangeText={(v) => { setEmail(v); setErr(''); }}
              placeholder="naam@gmail.com"
              placeholderTextColor="#A8937E"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              style={styles.input}
              accessibilityLabel={t('ईमेल')}
            />

            <Text style={styles.fieldLabel}>{mode === 'signup' ? t('पासवर्ड बनाएँ') : t('पासवर्ड')}</Text>
            <View style={styles.passRow}>
              <TextInput
                value={pass}
                onChangeText={(v) => { setPass(v); setErr(''); }}
                placeholder={t('कम से कम 8 अक्षर')}
                placeholderTextColor="#A8937E"
                secureTextEntry={!show}
                autoCapitalize="none"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                textContentType={mode === 'signup' ? 'newPassword' : 'password'}
                style={[styles.input, { flex: 1, borderWidth: 0 }]}
                accessibilityLabel={t('पासवर्ड')}
              />
              <Pressable onPress={() => setShow(!show)} accessibilityRole="button" accessibilityLabel={show ? t('पासवर्ड छिपाएँ') : t('पासवर्ड दिखाएँ')} hitSlop={8} style={styles.eye}>
                <Text style={styles.eyeText}>{show ? t('छिपाएँ') : t('दिखाएँ')}</Text>
              </Pressable>
            </View>

            {mode === 'signup' && (
              <>
                <Text style={styles.fieldLabel}>{t('पासवर्ड दोबारा लिखें')}</Text>
                <TextInput
                  value={pass2}
                  onChangeText={(v) => { setPass2(v); setErr(''); }}
                  placeholder={t('वही पासवर्ड')}
                  placeholderTextColor="#A8937E"
                  secureTextEntry={!show}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  style={styles.input}
                  accessibilityLabel={t('पासवर्ड दोबारा')}
                />

                <Text style={styles.fieldLabel}>{t('आपका शहर')}</Text>
                <Pressable onPress={() => setCityOpen(!cityOpen)} accessibilityRole="button" accessibilityState={{ expanded: cityOpen }} accessibilityLabel={t('आपका शहर') + ': ' + cityLabel(place)} style={[styles.input, styles.select, cityOpen && { borderColor: colors.saffron }]}>
                  <Text style={styles.selectText} numberOfLines={1}>{cityLabel(place)}</Text>
                  <Text style={[styles.chev, cityOpen && { transform: [{ rotate: '180deg' }] }]}>⌄</Text>
                </Pressable>
                {cityOpen && (
                  <View style={styles.cityBox}>
                    <TextInput value={cityQ} onChangeText={setCityQ} placeholder={t('शहर खोजें')} placeholderTextColor="#A8937E" style={styles.citySearch} accessibilityLabel={t('शहर खोजें')} />
                    <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled keyboardShouldPersistTaps="handled">
                      {cityList.map((c) => (
                        <Pressable key={c.name + (c.state ?? '')} onPress={() => { setCity(c.name); setCityOpen(false); setCityQ(''); }} accessibilityRole="radio" accessibilityState={{ selected: c.name === city }} style={({ pressed }) => [styles.dropRow, c.name === city && styles.dropRowOn, pressed && { opacity: 0.7 }]}>
                          <Text style={styles.rowNative}>{c.name}</Text>
                          {!!c.en && <Text style={styles.rowEn}>{c.en}</Text>}
                          <View style={{ flex: 1 }} />
                          {c.name === city && <Text style={styles.tick}>✓</Text>}
                        </Pressable>
                      ))}
                      {cityList.length === 0 && <Text style={[styles.hint, { padding: 12 }]}>{t('यह शहर सूची में नहीं है, पास का बड़ा शहर चुनें')}</Text>}
                    </ScrollView>
                  </View>
                )}
                <Text style={styles.hint}>{t('पंचांग, मुहूर्त और सूर्योदय का समय इसी शहर से बनेगा')}</Text>

                <Text style={styles.fieldLabel}>{t('जन्म तिथि')} <Text style={styles.opt}>{t('(ज़रूरी नहीं)')}</Text></Text>
                <View style={styles.dateRow}>
                  <TextInput value={dd} onChangeText={(v) => { setDd(v.replace(/\D/g, '').slice(0, 2)); setErr(''); }} placeholder={t('दिन')} placeholderTextColor="#A8937E" keyboardType="number-pad" style={[styles.input, styles.dateBox]} accessibilityLabel={t('जन्म का दिन')} />
                  <TextInput value={mo} onChangeText={(v) => { setMo(v.replace(/\D/g, '').slice(0, 2)); setErr(''); }} placeholder={t('महीना')} placeholderTextColor="#A8937E" keyboardType="number-pad" style={[styles.input, styles.dateBox]} accessibilityLabel={t('जन्म का महीना')} />
                  <TextInput value={yy} onChangeText={(v) => { setYy(v.replace(/\D/g, '').slice(0, 4)); setErr(''); }} placeholder={t('साल')} placeholderTextColor="#A8937E" keyboardType="number-pad" style={[styles.input, styles.dateBox, { flex: 1.4 }]} accessibilityLabel={t('जन्म का साल')} />
                </View>
                <Text style={styles.hint}>{t('मेरा भविष्य (राशिफल) के लिए। समय और जगह बाद में जोड़ सकते हैं।')}</Text>

                <Pressable onPress={() => { setAgree(!agree); setErr(''); }} accessibilityRole="checkbox" accessibilityState={{ checked: agree }} style={styles.agreeRow}>
                  <View style={[styles.box, agree && styles.boxOn]}>{agree && <Text style={styles.boxTick}>✓</Text>}</View>
                  <Text style={styles.agreeText}>{t('मैं नियम और गोपनीयता नीति से सहमत हूँ')}</Text>
                </Pressable>
                <Text style={styles.hint}>{t('गोत्र अगले पेज पर पूछा जाएगा।')}</Text>
              </>
            )}

            {!!err && <Text style={styles.err} accessibilityLiveRegion="polite">{t(err)}</Text>}
            {mode === 'login' && <Text style={styles.forgot}>{t('पासवर्ड भूल गए?')}</Text>}

            <Pressable onPress={submit} accessibilityRole="button" style={({ pressed }) => [styles.primary, pressed && { opacity: 0.9 }]}>
              <Text style={styles.primaryText}>{mode === 'login' ? t('लॉग इन करें') : t('खाता बनाएँ')}</Text>
            </Pressable>
          </View>

          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>{t('या सीधे जारी रखें')}</Text>
            <View style={styles.orLine} />
          </View>
          <View style={styles.socialRow}>
            <Social label="Google" a11y={t('{name} से जारी रखें', { name: 'Google' })} icon={<GoogleIcon />} onPress={() => onContinue()} />
            <Social label="Microsoft" a11y={t('{name} से जारी रखें', { name: 'Microsoft' })} icon={<MicrosoftIcon />} onPress={() => onContinue()} />
            <Social label="Facebook" a11y={t('{name} से जारी रखें', { name: 'Facebook' })} icon={<FacebookIcon />} onPress={() => onContinue()} />
          </View>

          {/* demo login: straight into the app with the demo user, no email or password */}
          <Pressable onPress={() => onContinue()} accessibilityRole="button" accessibilityLabel={t('डेमो लॉगिन, बिना खाते के ऐप देखें')} style={({ pressed }) => [styles.demoBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.demoBtnText}>{t('▶  डेमो लॉगिन')}</Text>
            <Text style={styles.demoBtnSub}>{t('बिना ईमेल-पासवर्ड के ऐप देखें')}</Text>
          </Pressable>

          <Text style={styles.note}>{t('आपका ईमेल सिर्फ़ login और पूजा के लिए इस्तेमाल होगा।')}</Text>
          <Text style={styles.demo}>{t('डेमो: अभी असली login नहीं जुड़ा है, कोई भी बटन आगे बढ़ा देगा। पासवर्ड कहीं सेव नहीं होता।')}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Social({ label, a11y, icon, onPress }: { label: string; a11y: string; icon: ReactNode; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={({ pressed }) => [styles.social, pressed && { backgroundColor: '#FFF1E0' }]}>
      {icon}
      <Text style={styles.socialText} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

function GlobeIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} stroke={colors.maroon} strokeWidth={1.8} fill="none" />
      <Path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" stroke={colors.maroon} strokeWidth={1.6} fill="none" />
    </Svg>
  );
}

function GoogleIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 48 48">
      <Path d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" fill="#FFC107" />
      <Path d="M6.3 14.7l7 5.1C15.2 15.1 19.3 11 24 11c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 15.6 2 8.3 6.7 4.6 13.6z" fill="#FF3D00" />
      <Path d="M24 46c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.6 37 27 38 24 38c-6 0-11.1-4-12.9-9.5l-7 5.4C7.9 41.1 15.4 46 24 46z" fill="#4CAF50" />
      <Path d="M44.5 20H24v8.5h11.8c-.9 2.6-2.6 4.8-4.8 6.4l6.6 5.4C41.4 37 45 31 45 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2" />
    </Svg>
  );
}

function MicrosoftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 22 22">
      <Rect x={0} y={0} width={10} height={10} fill="#F25022" />
      <Rect x={12} y={0} width={10} height={10} fill="#7FBA00" />
      <Rect x={0} y={12} width={10} height={10} fill="#00A4EF" />
      <Rect x={12} y={12} width={10} height={10} fill="#FFB900" />
    </Svg>
  );
}

function FacebookIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={12} fill="#1877F2" />
      <Path d="M13.4 24v-8.4h2.8l.4-3.3h-3.2v-2.1c0-.9.3-1.6 1.6-1.6h1.7V5.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.2v3.3H10V24z" fill="#FFFFFF" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingHorizontal: 22, paddingBottom: 24 },
  top: { alignItems: 'center', gap: 4, marginTop: 4, marginBottom: 6 },
  title: { fontSize: 28, fontWeight: '700', color: colors.maroon, marginTop: 8 },
  sub: { fontSize: 15, color: colors.muted },
  chev: { fontSize: 22, color: colors.maroon, marginTop: -8 },
  dropRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, minHeight: 46 },
  dropRowOn: { backgroundColor: '#FFF1E0' },
  rowNative: { fontSize: 16, fontWeight: '600', color: colors.ink },
  rowEn: { fontSize: 13, color: colors.muted },
  tick: { fontSize: 17, fontWeight: '800', color: colors.saffron },
  card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 16, marginTop: 14, gap: 6 },
  seg: { flexDirection: 'row', backgroundColor: '#FFF1E0', borderRadius: 12, padding: 4, marginBottom: 8 },
  segBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 40, borderRadius: 9, paddingHorizontal: 6 },
  segOn: { backgroundColor: colors.saffron },
  segText: { fontSize: 15, fontWeight: '700', color: colors.maroon },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.maroon, marginTop: 6 },
  input: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 14, minHeight: 50, fontSize: 16, color: colors.ink, backgroundColor: '#FFFDF9' },
  passRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, backgroundColor: '#FFFDF9' },
  eye: { paddingHorizontal: 14, minHeight: 48, justifyContent: 'center' },
  eyeText: { fontSize: 13, fontWeight: '700', color: colors.saffron },
  err: { fontSize: 13, color: '#B91C1C', marginTop: 4 },
  forgot: { fontSize: 13, color: colors.saffron, fontWeight: '600', alignSelf: 'flex-end', marginTop: 2 },
  primary: { backgroundColor: colors.saffron, borderRadius: 14, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  primaryText: { fontSize: 17, fontWeight: '700', color: colors.white },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  orLine: { flex: 1, height: 1, backgroundColor: colors.line },
  orText: { fontSize: 13, color: colors.muted },
  socialRow: { flexDirection: 'row', gap: 10 },
  social: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, borderRadius: 14, minHeight: 72, paddingVertical: 10 },
  socialText: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
  langBar: { alignItems: 'flex-end', marginTop: 8, zIndex: 10 },
  langPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 40 },
  langPillText: { fontSize: 14, fontWeight: '700', color: colors.ink },
  menu: { position: 'absolute', top: 46, right: 0, width: 230, backgroundColor: colors.white, borderRadius: 14, borderWidth: 1.5, borderColor: colors.saffron, paddingVertical: 4, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 14 },
  opt: { fontSize: 12, fontWeight: '400', color: colors.muted },
  hint: { fontSize: 12, color: colors.muted, marginTop: -1 },
  prefix: { fontSize: 16, fontWeight: '600', color: colors.ink, paddingLeft: 14 },
  select: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectText: { flex: 1, fontSize: 16, color: colors.ink },
  cityBox: { borderWidth: 1.5, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.white, overflow: 'hidden' },
  citySearch: { borderBottomWidth: 1, borderColor: colors.line, paddingHorizontal: 14, minHeight: 46, fontSize: 15, color: colors.ink },
  dateRow: { flexDirection: 'row', gap: 8 },
  dateBox: { flex: 1, textAlign: 'center' },
  agreeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, minHeight: 44 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.saffron, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.saffron },
  boxTick: { color: colors.white, fontSize: 15, fontWeight: '800' },
  agreeText: { flex: 1, fontSize: 14, color: colors.ink },
  demoBtn: { marginTop: 12, minHeight: 58, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.saffron, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  demoBtnText: { fontSize: 16, fontWeight: '700', color: colors.saffron },
  demoBtnSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  demo: { fontSize: 11.5, color: '#9A3412', textAlign: 'center', marginTop: 4 },
});
