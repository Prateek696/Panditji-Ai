import type { PujaIconId } from './components/PujaIcon';
import { panchangFor, tithiAt, type Panchang } from './panchang';

// What today is special for, worked out from today's panchang.
// SAMPLE content: the religious team must check names, rules and wording before launch.
// No fear claims and no promised results: say what the day is for and what people do.

export type Special = {
  kind: 'festival' | 'vrat' | 'tithi' | 'sankranti' | 'vaar';
  title: string;
  why: string; // what the day is for
  todo: string[]; // what people do
  puja?: PujaIconId; // a puja in the app that fits the day
};

type When = 'sunrise' | 'midday' | 'afternoon' | 'pradosh' | 'night';
const at = (p: Panchang, w: When) =>
  ({ sunrise: p.tithiNum, midday: p.tithiMidday, afternoon: p.tithiAfternoon, pradosh: p.tithiPradosh, night: p.tithiNight })[w];

// ---- big festivals: amanta month index (0 = Chaitra), tithi 1..30 ----
type Fest = { m: number; t: number; at?: When } & Omit<Special, 'kind'>;
const FESTIVALS: Fest[] = [
  { m: 0, t: 1, title: 'चैत्र नवरात्रि आरंभ · नव संवत्सर', why: 'हिंदू नव वर्ष और माँ दुर्गा की नौ दिन की उपासना का पहला दिन।', todo: ['कलश स्थापना (घटस्थापना)', 'माँ शैलपुत्री की पूजा', 'घर के द्वार पर तोरण'] },
  { m: 0, t: 9, at: 'midday', title: 'राम नवमी', why: 'भगवान श्री राम का जन्मोत्सव।', todo: ['दोपहर में राम जन्म की पूजा', 'रामचरितमानस पाठ', 'कन्या पूजन'], puja: 'sundarkand' },
  { m: 0, t: 15, title: 'हनुमान जयंती', why: 'हनुमान जी का जन्मोत्सव।', todo: ['हनुमान जी को सिंदूर और चोला', 'हनुमान चालीसा और सुंदरकांड'], puja: 'sundarkand' },
  { m: 1, t: 3, title: 'अक्षय तृतीया', why: 'नए और शुभ कामों की शुरुआत का दिन; दान का विशेष महत्व।', todo: ['लक्ष्मी-नारायण पूजा', 'जल से भरा घड़ा और अन्न दान'], puja: 'lakshmi' },
  { m: 3, t: 15, title: 'गुरु पूर्णिमा', why: 'गुरु और वेदव्यास जी के प्रति आदर का दिन।', todo: ['गुरु का आशीर्वाद', 'सत्यनारायण कथा'], puja: 'satyanarayan' },
  { m: 4, t: 5, title: 'नाग पंचमी', why: 'नाग देवता की पूजा का दिन।', todo: ['नाग देवता को दूध और फूल', 'शिव जी की पूजा'], puja: 'rudrabhishek' },
  { m: 4, t: 15, title: 'रक्षा बंधन · श्रावण पूर्णिमा', why: 'भाई-बहन के प्रेम का पर्व।', todo: ['भद्रा के बाद राखी बाँधें', 'सत्यनारायण कथा'], puja: 'satyanarayan' },
  { m: 4, t: 23, at: 'night', title: 'श्री कृष्ण जन्माष्टमी', why: 'भगवान श्री कृष्ण का जन्मोत्सव, आधी रात को।', todo: ['दिन भर व्रत', 'रात 12 बजे लड्डू गोपाल का अभिषेक और झूला', 'माखन-मिश्री का भोग'] },
  { m: 5, t: 4, at: 'midday', title: 'गणेश चतुर्थी', why: 'गणेश जी का जन्मोत्सव; दस दिन का गणेशोत्सव शुरू।', todo: ['गणेश जी की स्थापना', '21 दूर्वा और मोदक', 'इस रात चंद्र दर्शन न करें'], puja: 'ganesh' },
  { m: 5, t: 14, title: 'अनंत चतुर्दशी', why: 'भगवान विष्णु के अनंत रूप की पूजा; गणेश विसर्जन।', todo: ['अनंत सूत्र बाँधें', 'गणेश विसर्जन'], puja: 'satyanarayan' },
  { m: 5, t: 16, title: 'पितृ पक्ष आरंभ', why: 'पूर्वजों को याद करने और श्राद्ध के 16 दिन।', todo: ['तर्पण', 'ब्राह्मण भोजन या दान'] },
  { m: 5, t: 30, title: 'सर्वपितृ अमावस्या', why: 'पितृ पक्ष का अंतिम दिन; सभी पूर्वजों का श्राद्ध।', todo: ['तर्पण और श्राद्ध', 'दीपदान'] },
  { m: 6, t: 1, title: 'शारदीय नवरात्रि आरंभ', why: 'माँ दुर्गा की नौ दिन की उपासना का पहला दिन।', todo: ['घटस्थापना', 'माँ शैलपुत्री की पूजा'] },
  { m: 6, t: 8, title: 'दुर्गा अष्टमी', why: 'नवरात्रि की अष्टमी; माँ महागौरी की पूजा।', todo: ['कन्या पूजन', 'हवन'], puja: 'havan' },
  { m: 6, t: 10, at: 'afternoon', title: 'विजयादशमी · दशहरा', why: 'बुराई पर अच्छाई की जीत का पर्व।', todo: ['शस्त्र और वाहन पूजा', 'शमी पूजन', 'रावण दहन'] },
  { m: 6, t: 15, at: 'pradosh', title: 'शरद पूर्णिमा', why: 'साल की सबसे उज्ज्वल पूर्णिमा; लक्ष्मी जी की पूजा।', todo: ['खीर चाँदनी में रखें', 'लक्ष्मी पूजा', 'रात्रि जागरण'], puja: 'lakshmi' },
  { m: 6, t: 19, at: 'night', title: 'करवा चौथ', why: 'पति की लंबी उम्र की कामना से सुहागिनों का व्रत।', todo: ['निर्जल व्रत', 'शाम को करवा माता की कथा', 'चंद्र दर्शन के बाद व्रत खोलें'] },
  { m: 6, t: 28, at: 'pradosh', title: 'धनतेरस', why: 'धन्वंतरि जयंती और दीपावली उत्सव का पहला दिन।', todo: ['नए बर्तन या धातु की खरीद', 'शाम को यम दीपदान', 'कुबेर-लक्ष्मी पूजा'], puja: 'lakshmi' },
  { m: 6, t: 29, title: 'नरक चतुर्दशी · छोटी दीपावली', why: 'दीपावली से एक दिन पहले; अभ्यंग स्नान।', todo: ['सुबह उबटन से स्नान', 'शाम को दीपदान'] },
  { m: 6, t: 30, at: 'pradosh', title: 'दीपावली · लक्ष्मी पूजन', why: 'माँ लक्ष्मी और गणेश जी की पूजा का सबसे बड़ा पर्व।', todo: ['प्रदोष काल में लक्ष्मी-गणेश पूजन', 'बही-खाता पूजन', 'घर भर में दीये'], puja: 'lakshmi' },
  { m: 7, t: 1, title: 'गोवर्धन पूजा · अन्नकूट', why: 'गोवर्धन पर्वत और श्री कृष्ण की पूजा।', todo: ['गोबर से गोवर्धन बनाकर पूजा', 'अन्नकूट का भोग'] },
  { m: 7, t: 2, title: 'भाई दूज', why: 'भाई-बहन का पर्व; यम द्वितीया।', todo: ['बहन भाई को तिलक करे', 'भाई बहन को उपहार दे'] },
  { m: 7, t: 6, title: 'छठ पूजा', why: 'सूर्य देव और छठी मैया की उपासना।', todo: ['डूबते सूर्य को अर्घ्य', 'अगली सुबह उगते सूर्य को अर्घ्य'] },
  { m: 7, t: 15, title: 'कार्तिक पूर्णिमा · देव दीपावली', why: 'पवित्र स्नान और दीपदान का दिन; गुरु नानक जयंती।', todo: ['पवित्र नदी या घर पर गंगाजल से स्नान', 'दीपदान', 'सत्यनारायण कथा'], puja: 'satyanarayan' },
  { m: 8, t: 11, title: 'गीता जयंती', why: 'इसी दिन भगवान श्री कृष्ण ने अर्जुन को गीता का उपदेश दिया।', todo: ['श्रीमद्भगवद्गीता का पाठ', 'मोक्षदा एकादशी व्रत'], puja: 'satyanarayan' },
  { m: 8, t: 15, title: 'दत्तात्रेय जयंती · मार्गशीर्ष पूर्णिमा', why: 'भगवान दत्तात्रेय का जन्मोत्सव।', todo: ['दत्त पूजा', 'सत्यनारायण कथा'], puja: 'satyanarayan' },
  { m: 10, t: 5, title: 'वसंत पंचमी', why: 'माँ सरस्वती की पूजा; वसंत ऋतु का स्वागत।', todo: ['पीले वस्त्र', 'किताब और कलम की पूजा', 'बच्चों का विद्यारंभ'], puja: 'saraswati' },
  { m: 10, t: 29, at: 'night', title: 'महाशिवरात्रि', why: 'भगवान शिव की सबसे बड़ी रात्रि।', todo: ['व्रत', 'चारों प्रहर में रुद्राभिषेक', 'रात्रि जागरण और ॐ नमः शिवाय जाप'], puja: 'rudrabhishek' },
  { m: 11, t: 15, at: 'pradosh', title: 'होलिका दहन', why: 'होली से पहले की रात; बुराई के अंत का प्रतीक।', todo: ['भद्रा के बाद होलिका दहन', 'नई फसल की बालियाँ भूनना'] },
  { m: 11, t: 16, title: 'होली', why: 'रंगों का पर्व।', todo: ['रंग और गुलाल', 'बड़ों का आशीर्वाद'] },
];

// ---- ekadashi names: [month][0 = shukla, 1 = krishna] ----
const EKADASHI = [
  ['कामदा', 'वरूथिनी'], ['मोहिनी', 'अपरा'], ['निर्जला', 'योगिनी'], ['देवशयनी', 'कामिका'],
  ['श्रावण पुत्रदा', 'अजा'], ['परिवर्तिनी', 'इंदिरा'], ['पापांकुशा', 'रमा'], ['देवउठनी (प्रबोधिनी)', 'उत्पन्ना'],
  ['मोक्षदा', 'सफला'], ['पौष पुत्रदा', 'षटतिला'], ['जया', 'विजया'], ['आमलकी', 'पापमोचनी'],
];

// ---- weekday: Sunday..Saturday ----
const VAAR: Omit<Special, 'kind'>[] = [
  { title: 'रविवार · सूर्य देव का दिन', why: 'सूर्य देव की उपासना का दिन।', todo: ['सुबह तांबे के लोटे से सूर्य को जल (अर्घ्य)', 'आदित्य हृदय स्तोत्र'] },
  { title: 'सोमवार · भगवान शिव का दिन', why: 'भगवान शिव की पूजा का दिन।', todo: ['शिवलिंग पर जल और बेलपत्र', 'ॐ नमः शिवाय जाप'], puja: 'rudrabhishek' },
  { title: 'मंगलवार · हनुमान जी का दिन', why: 'हनुमान जी की उपासना का दिन।', todo: ['हनुमान चालीसा', 'सुंदरकांड पाठ', 'सिंदूर और चमेली का तेल'], puja: 'sundarkand' },
  { title: 'बुधवार · गणेश जी का दिन', why: 'गणेश जी की पूजा का दिन।', todo: ['गणेश जी को दूर्वा', 'ॐ गं गणपतये नमः'], puja: 'ganesh' },
  { title: 'गुरुवार · भगवान विष्णु और बृहस्पति देव का दिन', why: 'भगवान विष्णु की पूजा का दिन।', todo: ['पीले वस्त्र और पीला भोग', 'केले के पेड़ की पूजा', 'विष्णु सहस्रनाम'], puja: 'satyanarayan' },
  { title: 'शुक्रवार · माँ लक्ष्मी का दिन', why: 'माँ लक्ष्मी और संतोषी माता की पूजा का दिन।', todo: ['लक्ष्मी जी को कमल या लाल फूल', 'शाम को घी का दीपक'], puja: 'lakshmi' },
  { title: 'शनिवार · शनि देव और हनुमान जी का दिन', why: 'शनि देव और हनुमान जी की उपासना का दिन।', todo: ['पीपल के नीचे तिल के तेल का दीपक', 'हनुमान चालीसा'], puja: 'sundarkand' },
];

export function specialsFor(p: Panchang): Special[] {
  const out: Special[] = [];
  const add = (s: Special) => { if (!out.some((o) => o.title === s.title)) out.push(s); };

  for (const f of FESTIVALS) {
    // A festival on a kshaya pratipada belongs to the new month that starts that day.
    const kshayaHit = (f.at ?? 'sunrise') === 'sunrise' && f.t === p.tithiKshaya && f.m === (p.tithiKshaya === 1 ? (p.monthIndex + 1) % 12 : p.monthIndex);
    // Evening festivals go by the pradosh kaal rule, so a long tithi does not give two days.
    const onDay = f.at === 'pradosh' ? p.eveningTithis.includes(f.t) : f.t === at(p, f.at ?? 'sunrise');
    if (((f.m === p.monthIndex && onDay) || kshayaHit) && !p.adhik) {
      const { m: _m, t: _t, at: _a, ...s } = f;
      add({ kind: 'festival', ...s });
    }
  }

  if (p.sankranti) {
    const makar = p.sunRashi === 'मकर';
    add({
      kind: 'sankranti',
      title: makar ? 'मकर संक्रांति' : p.sankranti,
      why: makar ? 'सूर्य के मकर राशि में आने का पर्व; उत्तरायण का आरंभ।' : `आज सूर्य ${p.sunRashi} राशि में प्रवेश कर रहे हैं।`,
      todo: makar ? ['पवित्र स्नान', 'तिल-गुड़ का दान', 'खिचड़ी का भोग'] : ['स्नान और दान', 'सूर्य को अर्घ्य'],
    });
  }

  const sankh = p.paksha === 'शुक्ल' ? 0 : 1;
  // Sunrise tithi, or one that starts and ends before tomorrow's sunrise (kshaya): both count for today.
  const has = (n: number) => p.tithiNum === n || p.tithiKshaya === n;
  if (has(11) || has(26)) {
    add({ kind: 'vrat', title: `${EKADASHI[p.monthIndex][sankh]} एकादशी व्रत`, why: 'भगवान विष्णु की उपासना और व्रत का दिन।', todo: ['व्रत (अनाज नहीं)', 'विष्णु जी को तुलसी दल', 'अगले दिन द्वादशी पर पारण'], puja: 'satyanarayan' });
  }
  if (has(12) || has(27)) {
    add({ kind: 'tithi', title: 'द्वादशी · एकादशी व्रत का पारण', why: 'जिन्होंने कल एकादशी का व्रत रखा, वे आज सुबह व्रत खोलते हैं।', todo: ['सूर्योदय के बाद पारण', 'ब्राह्मण या ज़रूरतमंद को भोजन'] });
  }
  if (p.pradoshTithi) {
    const vaarName = ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि'][p.weekday];
    add({ kind: 'vrat', title: `${vaarName} प्रदोष व्रत`, why: 'त्रयोदशी की शाम, प्रदोष काल में भगवान शिव और माँ पार्वती की पूजा।', todo: ['दिन भर व्रत', 'सूर्यास्त के बाद प्रदोष काल में शिव पूजा', 'शिवलिंग पर जल, दूध और बेलपत्र'], puja: 'rudrabhishek' });
  }
  if (p.tithiMidday === 4 && !out.some((o) => o.title === 'गणेश चतुर्थी')) add({ kind: 'vrat', title: 'विनायक चतुर्थी', why: 'गणेश जी की पूजा और व्रत का दिन।', todo: ['दोपहर में गणेश पूजा', 'मोदक का भोग'], puja: 'ganesh' });
  if (p.tithiNight === 19 && !out.some((o) => o.title === 'करवा चौथ')) add({ kind: 'vrat', title: 'संकष्टी चतुर्थी', why: 'संकट दूर करने वाले गणेश जी का व्रत।', todo: ['दिन भर व्रत', 'चंद्रोदय पर अर्घ्य देकर व्रत खोलें'], puja: 'ganesh' });
  if (has(8)) add({ kind: 'tithi', title: 'मासिक दुर्गा अष्टमी', why: 'माँ दुर्गा की पूजा का दिन।', todo: ['दुर्गा सप्तशती या दुर्गा चालीसा'] });
  if (has(23)) add({ kind: 'tithi', title: 'कालाष्टमी', why: 'काल भैरव की पूजा का दिन।', todo: ['भैरव जी को दीपक', 'कुत्ते को रोटी'] });
  if (p.tithiNight === 29 && !out.some((o) => o.title === 'महाशिवरात्रि')) add({ kind: 'vrat', title: 'मासिक शिवरात्रि', why: 'हर महीने की शिवरात्रि; शिव पूजा की रात।', todo: ['रात में शिव पूजा', 'ॐ नमः शिवाय जाप'], puja: 'rudrabhishek' });
  // Purnima vrat: the evening Purnima is there. Not repeated when a Purnima festival already names it.
  if (p.purnimaVrat && !out.some((o) => o.title.includes('पूर्णिमा'))) add({ kind: 'tithi', title: `${p.month} पूर्णिमा`, why: 'पूर्णिमा पर सत्यनारायण कथा और दान का विशेष महत्व है।', todo: ['सत्यनारायण कथा', 'शाम को चंद्रमा को अर्घ्य'], puja: 'satyanarayan' });
  if (has(30)) add({ kind: 'tithi', title: `${p.month} अमावस्या`, why: 'पूर्वजों को याद करने और दान का दिन।', todo: ['पितरों के लिए तर्पण', 'पीपल के नीचे दीपक'] });

  add({ kind: 'vaar', ...VAAR[p.weekday] });
  // Most important first: festival, vrat, sankranti, tithi, then the weekday.
  const rank: Record<Special['kind'], number> = { festival: 0, vrat: 1, sankranti: 2, tithi: 3, vaar: 4 };
  return out.sort((a, b) => rank[a.kind] - rank[b.kind]);
}

// Next Ekadashi from today (today counts), by the same sunrise rule as specialsFor.
// A quick tithi check at about sunrise finds the candidate day; the full panchang confirms it and gives the name.
export function nextEkadashi(from: Date = new Date()): { date: Date; name: string; daysAway: number } | null {
  for (let d = 0; d < 20; d++) {
    const day = new Date(from.getTime() + d * 86400000);
    const sunriseIsh = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 1, 30)); // ~7:00 IST
    const t = tithiAt(sunriseIsh);
    if (t !== 10 && t !== 11 && t !== 25 && t !== 26) continue;
    const p = panchangFor(day);
    if (p.tithiNum === 11 || p.tithiNum === 26 || p.tithiKshaya === 11 || p.tithiKshaya === 26) {
      return { date: day, name: `${EKADASHI[p.monthIndex][p.paksha === 'शुक्ल' ? 0 : 1]} एकादशी`, daysAway: d };
    }
  }
  return null;
}
