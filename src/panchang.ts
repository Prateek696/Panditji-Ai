import * as Astro from 'astronomy-engine';

// Today's panchang, calculated on the phone from the Sun and Moon positions.
// Tithi, nakshatra, yoga and karana are taken at sunrise (the usual rule for the day).
// Sidereal positions use the Lahiri ayanamsa. Month names are amanta.
// The religious team should compare it with their own panchang before launch.

export type Place = { name: string; lat: number; lon: number; tzMinutes: number; en?: string; state?: string };
export const DEFAULT_PLACE: Place = { name: 'नई दिल्ली', lat: 28.6139, lon: 77.209, tzMinutes: 330, en: 'New Delhi', state: 'दिल्ली' };

// Every state and union territory, with its capital first and then main cities (all India time, UTC+5:30).
// Used for the panchang city (Profile) and the birth place (मेरा भविष्य).
type CityRow = readonly [string, string, number, number];
export type IndiaState = { name: string; en: string; ut: boolean; cities: Place[] };
const S = (name: string, en: string, ut: boolean, rows: CityRow[]): IndiaState => ({
  name, en, ut, cities: rows.map(([n, e, lat, lon]) => ({ name: n, en: e, lat, lon, tzMinutes: 330, state: name })),
});
export const STATES: IndiaState[] = [
  S('आंध्र प्रदेश', 'Andhra Pradesh', false, [['अमरावती', 'Amaravati', 16.51, 80.52], ['विशाखापत्तनम', 'Visakhapatnam', 17.69, 83.22], ['विजयवाड़ा', 'Vijayawada', 16.51, 80.65], ['तिरुपति', 'Tirupati', 13.63, 79.42], ['गुंटूर', 'Guntur', 16.31, 80.44]]),
  S('अरुणाचल प्रदेश', 'Arunachal Pradesh', false, [['ईटानगर', 'Itanagar', 27.08, 93.61], ['तवांग', 'Tawang', 27.59, 91.87]]),
  S('असम', 'Assam', false, [['गुवाहाटी', 'Guwahati', 26.14, 91.74], ['डिब्रूगढ़', 'Dibrugarh', 27.47, 94.91], ['सिलचर', 'Silchar', 24.83, 92.78], ['जोरहाट', 'Jorhat', 26.75, 94.2]]),
  S('बिहार', 'Bihar', false, [['पटना', 'Patna', 25.59, 85.14], ['गया', 'Gaya', 24.79, 85.0], ['भागलपुर', 'Bhagalpur', 25.24, 86.97], ['मुज़फ़्फ़रपुर', 'Muzaffarpur', 26.12, 85.39], ['दरभंगा', 'Darbhanga', 26.15, 85.9]]),
  S('छत्तीसगढ़', 'Chhattisgarh', false, [['रायपुर', 'Raipur', 21.25, 81.63], ['बिलासपुर', 'Bilaspur', 22.08, 82.15], ['भिलाई', 'Bhilai', 21.21, 81.38]]),
  S('गोवा', 'Goa', false, [['पणजी', 'Panaji', 15.49, 73.83], ['मडगांव', 'Margao', 15.27, 73.96]]),
  S('गुजरात', 'Gujarat', false, [['गांधीनगर', 'Gandhinagar', 23.22, 72.65], ['अहमदाबाद', 'Ahmedabad', 23.02, 72.57], ['सूरत', 'Surat', 21.17, 72.83], ['वडोदरा', 'Vadodara', 22.31, 73.18], ['राजकोट', 'Rajkot', 22.3, 70.8], ['द्वारका', 'Dwarka', 22.24, 68.97]]),
  S('हरियाणा', 'Haryana', false, [['गुरुग्राम', 'Gurugram', 28.46, 77.03], ['फ़रीदाबाद', 'Faridabad', 28.41, 77.32], ['कुरुक्षेत्र', 'Kurukshetra', 29.97, 76.88], ['हिसार', 'Hisar', 29.15, 75.72], ['पानीपत', 'Panipat', 29.39, 76.97]]),
  S('हिमाचल प्रदेश', 'Himachal Pradesh', false, [['शिमला', 'Shimla', 31.1, 77.17], ['धर्मशाला', 'Dharamshala', 32.22, 76.32], ['मंडी', 'Mandi', 31.71, 76.93]]),
  S('झारखंड', 'Jharkhand', false, [['रांची', 'Ranchi', 23.34, 85.31], ['जमशेदपुर', 'Jamshedpur', 22.8, 86.2], ['धनबाद', 'Dhanbad', 23.8, 86.43], ['देवघर', 'Deoghar', 24.48, 86.7]]),
  S('कर्नाटक', 'Karnataka', false, [['बेंगलुरु', 'Bengaluru', 12.97, 77.59], ['मैसूरु', 'Mysuru', 12.3, 76.64], ['मंगलुरु', 'Mangaluru', 12.91, 74.86], ['हुब्बल्ली', 'Hubballi', 15.36, 75.12], ['उडुपी', 'Udupi', 13.34, 74.75]]),
  S('केरल', 'Kerala', false, [['तिरुवनंतपुरम', 'Thiruvananthapuram', 8.52, 76.94], ['कोच्चि', 'Kochi', 9.93, 76.27], ['कोझिकोड', 'Kozhikode', 11.26, 75.78], ['त्रिशूर', 'Thrissur', 10.53, 76.21]]),
  S('मध्य प्रदेश', 'Madhya Pradesh', false, [['भोपाल', 'Bhopal', 23.26, 77.41], ['इंदौर', 'Indore', 22.72, 75.86], ['उज्जैन', 'Ujjain', 23.18, 75.78], ['ग्वालियर', 'Gwalior', 26.22, 78.18], ['जबलपुर', 'Jabalpur', 23.18, 79.99]]),
  S('महाराष्ट्र', 'Maharashtra', false, [['मुंबई', 'Mumbai', 19.08, 72.88], ['पुणे', 'Pune', 18.52, 73.86], ['नागपुर', 'Nagpur', 21.15, 79.09], ['नासिक', 'Nashik', 20.0, 73.79], ['छत्रपति संभाजीनगर (औरंगाबाद)', 'Chhatrapati Sambhajinagar (Aurangabad)', 19.88, 75.34], ['कोल्हापुर', 'Kolhapur', 16.7, 74.24]]),
  S('मणिपुर', 'Manipur', false, [['इंफाल', 'Imphal', 24.82, 93.94]]),
  S('मेघालय', 'Meghalaya', false, [['शिलांग', 'Shillong', 25.58, 91.89]]),
  S('मिज़ोरम', 'Mizoram', false, [['आइज़ोल', 'Aizawl', 23.73, 92.72]]),
  S('नागालैंड', 'Nagaland', false, [['कोहिमा', 'Kohima', 25.67, 94.11], ['दीमापुर', 'Dimapur', 25.9, 93.73]]),
  S('ओडिशा', 'Odisha', false, [['भुवनेश्वर', 'Bhubaneswar', 20.3, 85.82], ['पुरी', 'Puri', 19.81, 85.83], ['कटक', 'Cuttack', 20.46, 85.88], ['राउरकेला', 'Rourkela', 22.26, 84.85]]),
  S('पंजाब', 'Punjab', false, [['अमृतसर', 'Amritsar', 31.63, 74.87], ['लुधियाना', 'Ludhiana', 30.9, 75.86], ['जालंधर', 'Jalandhar', 31.33, 75.58], ['पटियाला', 'Patiala', 30.34, 76.39]]),
  S('राजस्थान', 'Rajasthan', false, [['जयपुर', 'Jaipur', 26.91, 75.79], ['जोधपुर', 'Jodhpur', 26.24, 73.02], ['उदयपुर', 'Udaipur', 24.59, 73.71], ['कोटा', 'Kota', 25.21, 75.86], ['अजमेर', 'Ajmer', 26.45, 74.64], ['बीकानेर', 'Bikaner', 28.02, 73.31]]),
  S('सिक्किम', 'Sikkim', false, [['गंगटोक', 'Gangtok', 27.33, 88.61]]),
  S('तमिलनाडु', 'Tamil Nadu', false, [['चेन्नई', 'Chennai', 13.08, 80.27], ['मदुरै', 'Madurai', 9.93, 78.12], ['कोयंबटूर', 'Coimbatore', 11.02, 76.96], ['तिरुचिरापल्ली', 'Tiruchirappalli', 10.79, 78.7], ['रामेश्वरम', 'Rameswaram', 9.29, 79.31]]),
  S('तेलंगाना', 'Telangana', false, [['हैदराबाद', 'Hyderabad', 17.39, 78.49], ['वारंगल', 'Warangal', 17.97, 79.59], ['निज़ामाबाद', 'Nizamabad', 18.67, 78.09]]),
  S('त्रिपुरा', 'Tripura', false, [['अगरतला', 'Agartala', 23.83, 91.29]]),
  S('उत्तर प्रदेश', 'Uttar Pradesh', false, [['लखनऊ', 'Lucknow', 26.85, 80.95], ['वाराणसी', 'Varanasi', 25.32, 82.97], ['कानपुर', 'Kanpur', 26.45, 80.33], ['प्रयागराज', 'Prayagraj', 25.44, 81.85], ['अयोध्या', 'Ayodhya', 26.8, 82.2], ['मथुरा', 'Mathura', 27.49, 77.67], ['आगरा', 'Agra', 27.18, 78.01], ['गोरखपुर', 'Gorakhpur', 26.76, 83.37], ['मेरठ', 'Meerut', 28.98, 77.71], ['नोएडा', 'Noida', 28.54, 77.39], ['बरेली', 'Bareilly', 28.37, 79.43]]),
  S('उत्तराखंड', 'Uttarakhand', false, [['देहरादून', 'Dehradun', 30.32, 78.03], ['हरिद्वार', 'Haridwar', 29.95, 78.16], ['ऋषिकेश', 'Rishikesh', 30.09, 78.27], ['नैनीताल', 'Nainital', 29.38, 79.46]]),
  S('पश्चिम बंगाल', 'West Bengal', false, [['कोलकाता', 'Kolkata', 22.57, 88.36], ['सिलीगुड़ी', 'Siliguri', 26.73, 88.4], ['दुर्गापुर', 'Durgapur', 23.52, 87.31], ['आसनसोल', 'Asansol', 23.68, 86.98]]),
  S('अंडमान और निकोबार द्वीपसमूह', 'Andaman and Nicobar Islands', true, [['श्री विजयपुरम (पोर्ट ब्लेयर)', 'Sri Vijaya Puram (Port Blair)', 11.62, 92.73]]),
  S('चंडीगढ़', 'Chandigarh', true, [['चंडीगढ़', 'Chandigarh', 30.73, 76.78]]),
  S('दादरा और नगर हवेली और दमन और दीव', 'Dadra and Nagar Haveli and Daman and Diu', true, [['दमन', 'Daman', 20.4, 72.83], ['सिलवासा', 'Silvassa', 20.27, 73.02], ['दीव', 'Diu', 20.71, 70.98]]),
  S('दिल्ली', 'Delhi', true, [['नई दिल्ली', 'New Delhi', 28.61, 77.21]]),
  S('जम्मू और कश्मीर', 'Jammu and Kashmir', true, [['श्रीनगर', 'Srinagar', 34.08, 74.8], ['जम्मू', 'Jammu', 32.73, 74.86], ['कटरा', 'Katra', 32.99, 74.93]]),
  S('लद्दाख', 'Ladakh', true, [['लेह', 'Leh', 34.15, 77.58], ['कारगिल', 'Kargil', 34.56, 76.13]]),
  S('लक्षद्वीप', 'Lakshadweep', true, [['कवरत्ती', 'Kavaratti', 10.57, 72.64]]),
  S('पुडुचेरी', 'Puducherry', true, [['पुडुचेरी', 'Puducherry', 11.94, 79.81]]),
];
// All cities in one list, New Delhi first (the default).
export const CITIES: Place[] = (() => {
  const all = STATES.flatMap((st) => st.cities);
  const delhi = all.find((c) => c.name === 'नई दिल्ली')!;
  return [delhi, ...all.filter((c) => c !== delhi)];
})();
export const stateOf = (p: Place): IndiaState => STATES.find((st) => st.name === p.state || st.cities.some((c) => c.name === p.name)) ?? STATES.find((st) => st.en === 'Delhi')!;

// The user's city (chosen in Profile). Panchang times use it unless a place is passed.
let current: Place = DEFAULT_PLACE;
export const currentPlace = () => current;
export const setCurrentPlace = (p: Place) => { current = p; };

export const TITHI_NAMES = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'];
export const NAKSHATRAS = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'];
export const YOGAS = ['विष्कुंभ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगंड', 'सुकर्मा', 'धृति', 'शूल', 'गंड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इंद्र', 'वैधृति'];
const KARANA_MOVING = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)'];
export const RASHIS = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
export const MONTHS = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
export const VAARS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const GREG_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
// Rahu kaal is the Nth of 8 equal parts of the day, by weekday (Sun..Sat).
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];

export type Panchang = {
  place: Place;
  dateText: string; // 21 दिसंबर 2026
  vaar: string;
  weekday: number; // 0 = Sunday
  month: string; // amanta month, e.g. मार्गशीर्ष (or अधिक …)
  monthIndex: number; // 0 = Chaitra
  adhik: boolean;
  paksha: 'शुक्ल' | 'कृष्ण';
  tithiNum: number; // 1..30 (1–15 shukla, 16–30 krishna; 15 purnima, 30 amavasya)
  tithi: string; // name in the paksha, e.g. एकादशी / पूर्णिमा / अमावस्या
  tithiEnds: Date | null;
  nakshatra: string;
  nakshatraEnds: Date | null;
  yoga: string;
  karana: string;
  moonRashi: string;
  sunRashi: string;
  sankranti: string | null; // Sun enters a new rashi today
  sunrise: Date;
  sunset: Date;
  rahuKaal: [Date, Date];
  abhijit: [Date, Date] | null; // not taken on Wednesday
  tithiMidday: number; // madhyahna (Ganesh Chaturthi, Ram Navami)
  tithiAfternoon: number; // aparahna (Dussehra)
  tithiPradosh: number; // tithi about an hour after sunset (Pradosh, Diwali, Holika)
  tithiNight: number; // tithi near midnight (Shivratri, Janmashtami, Karwa Chauth moonrise)
  // A tithi that starts after today's sunrise and ends before tomorrow's (kshaya). It is never
  // the tithi at any sunrise, so its vrat and festival fall on today. Usually null.
  tithiKshaya: number | null;
  // 13 or 28 when today is the Pradosh vrat day, else null. Trayodashi must be there in the
  // pradosh kaal (sunset to about 2h 24m after); if it is there on two evenings, the evening
  // with more of it wins (so a long trayodashi gives one Pradosh, not two).
  pradoshTithi: 13 | 28 | null;
  // Tithis whose evening is today by that rule (one, sometimes two). Evening festivals use it.
  eveningTithis: number[];
  // Today is the Purnima vrat day: the first day with Purnima at midday (madhyahna). If no
  // midday has it, the day it is there at sunrise. This matches published calendars for 2026-27.
  // The bath and daan day, and festivals like Raksha Bandhan, still go by the sunrise tithi.
  purnimaVrat: boolean;
};

export const tithiAt = (d: Date) => Math.floor(Astro.MoonPhase(d) / 12) + 1;

const norm = (x: number) => ((x % 360) + 360) % 360;
// Lahiri ayanamsa: 23.853° at J2000, about 50.28″ per year.
const ayanamsa = (d: Date) => 23.853 + ((d.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86400000)) * (50.28 / 3600);
const sunTrop = (d: Date) => Astro.SunPosition(d).elon;
const moonTrop = (d: Date) => Astro.EclipticGeoMoon(d).lon;
const sunSid = (d: Date) => norm(sunTrop(d) - ayanamsa(d));
const moonSid = (d: Date) => norm(moonTrop(d) - ayanamsa(d));

// Find when f(t) (an angle that grows with time) reaches `target`, searching forward up to `days`.
function findCrossing(f: (d: Date) => number, start: Date, target: number, days: number): Date | null {
  const gap = (d: Date) => norm(target - f(d)); // degrees still to go, 0..360
  let lo = start.getTime();
  let hi = lo;
  const step = 2 * 3600000;
  let prev = gap(start);
  for (let t = lo + step; t <= lo + days * 86400000; t += step) {
    const g = gap(new Date(t));
    if (g > prev + 180 || g < 1e-9) { hi = t; break; } // wrapped past the target
    prev = g;
    lo = t;
  }
  if (hi === start.getTime()) return null;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (gap(new Date(mid)) > 180) hi = mid; else lo = mid;
  }
  return new Date(hi);
}

// Start and end (ms) of the first tithi n (1..30) that begins after `from`.
function tithiSpan(n: number, from: Date): [number, number] | null {
  const s = Astro.SearchMoonPhase(((n - 1) * 12) % 360, from, 32);
  if (!s) return null;
  const e = Astro.SearchMoonPhase((n * 12) % 360, s.date, 3);
  return e ? [s.date.getTime(), e.date.getTime()] : null;
}

const PRADOSH_KAAL = 144 * 60000; // 6 ghati after sunset
const DAY = 86400000;
// Is today the evening for tithi n? It must be there in today's pradosh kaal, and more of it than
// on the evening before (a tie goes to the earlier evening) and at least as much as the evening after.
function eveningOf(sunset: Date, n: number): boolean {
  const ss = sunset.getTime();
  // Start the search early enough to catch the tithi already running yesterday evening.
  const span = tithiSpan(n, new Date(ss - DAY - 30 * 3600000));
  if (!span) return false;
  const overlap = (eve: number) => Math.max(0, Math.min(span[1], eve + PRADOSH_KAAL) - Math.max(span[0], eve));
  const [yest, today, tom] = [overlap(ss - DAY), overlap(ss), overlap(ss + DAY)];
  if (today > 0 && today > yest && today >= tom) return true;
  // It missed every pradosh kaal (began after last evening's and ended before tonight's): today.
  return today === 0 && yest === 0 && span[0] >= ss - DAY + PRADOSH_KAAL && span[1] <= ss;
}
function purnimaVratOn(midday: number, sunriseTithi: number, kshaya: number | null): boolean {
  const at = (ms: number) => tithiAt(new Date(ms)) === 15;
  if (at(midday - DAY)) return false; // yesterday was the day
  if (at(midday)) return true;
  return !at(midday + DAY) && (sunriseTithi === 15 || kshaya === 15);
}
// Tithis there in today's pradosh kaal (or just before it) whose evening is today.
function eveningTithisOn(sunset: Date): number[] {
  const ss = sunset.getTime();
  const near = new Set([tithiAt(new Date(ss - 6 * 3600000)), tithiAt(sunset), tithiAt(new Date(ss + PRADOSH_KAAL))]);
  return [...near].filter((n) => eveningOf(sunset, n));
}

// Wall clock in the place's time zone, read with getUTC* methods.
const local = (d: Date, p: Place) => new Date(d.getTime() + p.tzMinutes * 60000);
export const hhmm = (d: Date, p: Place = currentPlace()) => {
  const l = local(d, p);
  let h = l.getUTCHours();
  const m = l.getUTCMinutes();
  const ap = h < 12 ? 'AM' : 'PM';
  h = h % 12 || 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ap}`;
};
// "आज 4:12 PM" / "कल 6:05 AM" relative to the given day.
export const whenText = (d: Date | null, day: Date, p: Place = currentPlace()) => {
  if (!d) return '';
  const a = local(d, p);
  const b = local(day, p);
  const diff = Math.round((Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate()) - Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate())) / 86400000);
  return `${diff === 0 ? '' : diff === 1 ? 'कल ' : ''}${hhmm(d, p)} तक`;
};

export function panchangFor(now: Date = new Date(), place: Place = currentPlace()): Panchang {
  const obs = new Astro.Observer(place.lat, place.lon, 0);
  // Local midnight of today, as a UTC instant.
  const l = local(now, place);
  const midnight = new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()) - place.tzMinutes * 60000);
  const sunrise = Astro.SearchRiseSet(Astro.Body.Sun, obs, +1, midnight, 1)!.date;
  const sunset = Astro.SearchRiseSet(Astro.Body.Sun, obs, -1, sunrise, 1)!.date;
  const t = sunrise;

  const phase = Astro.MoonPhase(t);
  const tIdx = Math.floor(phase / 12); // 0..29
  const tithiNum = tIdx + 1;
  const paksha = tithiNum <= 15 ? 'शुक्ल' : 'कृष्ण';
  const tithi = tithiNum === 15 ? 'पूर्णिमा' : tithiNum === 30 ? 'अमावस्या' : TITHI_NAMES[(tithiNum - 1) % 15];
  const te = Astro.SearchMoonPhase(((tIdx + 1) * 12) % 360, t, 2);

  const ms = moonSid(t);
  const nIdx = Math.floor(ms / (360 / 27));
  const nakEnds = findCrossing(moonSid, t, ((nIdx + 1) * 360) / 27 % 360, 2);
  const yIdx = Math.floor(norm(sunSid(t) + ms) / (360 / 27));
  const kIdx = Math.floor(phase / 6); // 0..59
  const karana = kIdx === 0 ? 'किंस्तुघ्न' : kIdx === 57 ? 'शकुनि' : kIdx === 58 ? 'चतुष्पद' : kIdx === 59 ? 'नाग' : KARANA_MOVING[(kIdx - 1) % 7];

  // Amanta month: named from the Sun's rashi at the new moon that began it.
  // If the next new moon has the Sun in the same rashi, this month is adhik.
  const back = new Date(t.getTime() - 31 * 86400000);
  let nm = Astro.SearchMoonPhase(0, back, 32)!.date;
  for (let i = 0; i < 2; i++) {
    const n2 = Astro.SearchMoonPhase(0, new Date(nm.getTime() + 86400000), 32)!.date;
    if (n2.getTime() <= t.getTime()) nm = n2; else break;
  }
  const nextNm = Astro.SearchMoonPhase(0, new Date(nm.getTime() + 86400000), 32)!.date;
  const signAt = (d: Date) => Math.floor(sunSid(d) / 30);
  const s1 = signAt(nm);
  const adhik = s1 === signAt(nextNm);
  const monthIndex = (s1 + 1) % 12;

  const sunSign = Math.floor(sunSid(t) / 30);
  const signYesterday = Math.floor(sunSid(new Date(t.getTime() - 86400000)) / 30);
  const sankranti = sunSign !== signYesterday ? `${RASHIS[sunSign]} संक्रांति` : null;

  const day = sunset.getTime() - sunrise.getTime();
  const lw = local(t, place).getUTCDay();
  const part = day / 8;
  const rs = sunrise.getTime() + (RAHU_PART[lw] - 1) * part;
  const mid = sunrise.getTime() + day / 2;
  const muhurta = day / 15;
  const lt = local(t, place);
  const evenings = eveningTithisOn(sunset);
  const nextSunrise = Astro.SearchRiseSet(Astro.Body.Sun, obs, +1, new Date(sunrise.getTime() + 12 * 3600000), 1)!.date;
  const tithiNext = tithiAt(nextSunrise);
  const tithiKshaya = (tithiNext - tithiNum + 30) % 30 === 2 ? (tithiNum % 30) + 1 : null;

  return {
    place,
    dateText: `${lt.getUTCDate()} ${GREG_MONTHS[lt.getUTCMonth()]} ${lt.getUTCFullYear()}`,
    vaar: VAARS[lw],
    weekday: lw,
    month: `${adhik ? 'अधिक ' : ''}${MONTHS[monthIndex]}`,
    monthIndex,
    adhik,
    paksha,
    tithiNum,
    tithi,
    tithiEnds: te ? te.date : null,
    nakshatra: NAKSHATRAS[nIdx],
    nakshatraEnds: nakEnds,
    yoga: YOGAS[yIdx],
    karana,
    moonRashi: RASHIS[Math.floor(ms / 30)],
    sunRashi: RASHIS[sunSign],
    sankranti,
    sunrise,
    sunset,
    rahuKaal: [new Date(rs), new Date(rs + part)],
    abhijit: lw === 3 ? null : [new Date(mid - muhurta / 2), new Date(mid + muhurta / 2)],
    tithiMidday: tithiAt(new Date(mid)),
    tithiAfternoon: tithiAt(new Date(sunrise.getTime() + day * 0.7)),
    tithiPradosh: tithiAt(new Date(sunset.getTime() + 60 * 60000)),
    tithiNight: tithiAt(new Date(sunset.getTime() + 6 * 3600000)),
    tithiKshaya,
    eveningTithis: evenings,
    pradoshTithi: evenings.includes(13) ? 13 : evenings.includes(28) ? 28 : null,
    purnimaVrat: purnimaVratOn(mid, tithiNum, tithiKshaya),
  };
}

// ---- birth chart (janma kundli basics) ----
export type BirthStars = {
  moonRashi: number; // 0 = मेष
  nakshatra: number; // 0 = अश्विनी
  pada: number; // 1..4
  sunRashi: number;
  lagna: number | null; // ascendant rashi; null when birth time is not known
  nakshatraSure: boolean; // false if the nakshatra changes during the birth day (time unknown)
};

// Sidereal ascendant from the local sidereal time and latitude.
function lagnaAt(d: Date, lat: number, lon: number): number {
  const ramc = norm(Astro.SiderealTime(d) * 15 + lon) * (Math.PI / 180);
  const eps = 23.4367 * (Math.PI / 180);
  const phi = lat * (Math.PI / 180);
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * (180 / Math.PI);
  return Math.floor(norm(asc - ayanamsa(d)) / 30);
}

// `local` is the birth date and time as written on the clock in that place (y, m 1-12, d, h, min).
export function birthStars(
  y: number, m: number, d: number, h: number | null, min: number | null, place: Place,
): BirthStars {
  const known = h !== null && min !== null;
  const at = (hh: number, mm: number) => new Date(Date.UTC(y, m - 1, d, hh, mm) - place.tzMinutes * 60000);
  const t = known ? at(h!, min!) : at(12, 0);
  const ms = moonSid(t);
  const nak = Math.floor(ms / (360 / 27));
  const nakStart = Math.floor(moonSid(at(0, 0)) / (360 / 27));
  const nakEnd = Math.floor(moonSid(at(23, 59)) / (360 / 27));
  return {
    moonRashi: Math.floor(ms / 30),
    nakshatra: nak,
    pada: Math.floor((ms % (360 / 27)) / (360 / 108)) + 1,
    sunRashi: Math.floor(sunSid(t) / 30),
    lagna: known ? lagnaAt(t, place.lat, place.lon) : null,
    nakshatraSure: known || nakStart === nakEnd,
  };
}

// Moon's rashi and nakshatra right now, for today's guidance.
export function moonNow(d: Date = new Date()) {
  const ms = moonSid(d);
  return { rashi: Math.floor(ms / 30), nakshatra: Math.floor(ms / (360 / 27)) };
}
