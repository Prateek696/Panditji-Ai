import type { PujaIconId } from './components/PujaIcon';
import { NAKSHATRAS, RASHIS, moonNow, type BirthStars } from './panchang';

// Guidance from traditional Jyotish (rashi and nakshatra nature, Chandra bala, Tara bala).
// SAMPLE text: the religious team should review it. Rules for this content:
// no fear claims, no promised results, no advice on health, money or relationships decisions.

export const JYOTISH_NOTE =
  'यह वैदिक ज्योतिष की परंपरा पर आधारित मार्गदर्शन है, पक्की भविष्यवाणी नहीं। सेहत, पैसे या रिश्तों के बड़े फ़ैसले इसके भरोसे न लें।';

type RashiInfo = { lord: string; deity: string; day: string; color: string; mantra: string; nature: string; care: string; puja: PujaIconId };
export const RASHI_INFO: RashiInfo[] = [
  { lord: 'मंगल', deity: 'हनुमान जी', day: 'मंगलवार', color: 'लाल', mantra: 'ॐ अं अंगारकाय नमः', nature: 'साहसी, ऊर्जावान और आगे बढ़कर काम शुरू करने वाले।', care: 'जल्दबाज़ी और गुस्से से बचें।', puja: 'sundarkand' },
  { lord: 'शुक्र', deity: 'माँ लक्ष्मी', day: 'शुक्रवार', color: 'सफ़ेद', mantra: 'ॐ शुं शुक्राय नमः', nature: 'धैर्यवान, भरोसेमंद और सुंदर चीज़ें पसंद करने वाले।', care: 'ज़िद छोड़कर दूसरों की बात भी सुनें।', puja: 'lakshmi' },
  { lord: 'बुध', deity: 'गणेश जी', day: 'बुधवार', color: 'हरा', mantra: 'ॐ बुं बुधाय नमः', nature: 'बातचीत में कुशल, जिज्ञासु और जल्दी सीखने वाले।', care: 'एक समय में एक काम पर मन लगाएँ।', puja: 'ganesh' },
  { lord: 'चंद्र', deity: 'भगवान शिव', day: 'सोमवार', color: 'सफ़ेद, चाँदी', mantra: 'ॐ सों सोमाय नमः', nature: 'भावुक, परिवार से जुड़े और सबका ध्यान रखने वाले।', care: 'मन की बात कहें, अंदर न रखें।', puja: 'rudrabhishek' },
  { lord: 'सूर्य', deity: 'सूर्य देव', day: 'रविवार', color: 'सुनहरा, नारंगी', mantra: 'ॐ घृणि सूर्याय नमः', nature: 'आत्मविश्वासी, उदार और नेतृत्व करने वाले।', care: 'दूसरों की राय को भी सम्मान दें।', puja: 'havan' },
  { lord: 'बुध', deity: 'गणेश जी', day: 'बुधवार', color: 'हरा', mantra: 'ॐ बुं बुधाय नमः', nature: 'व्यवस्थित, मेहनती और बारीकी से देखने वाले।', care: 'छोटी बातों की ज़्यादा चिंता न करें।', puja: 'ganesh' },
  { lord: 'शुक्र', deity: 'माँ लक्ष्मी', day: 'शुक्रवार', color: 'सफ़ेद, हल्का नीला', mantra: 'ॐ शुं शुक्राय नमः', nature: 'संतुलित, न्यायप्रिय और मिलनसार।', care: 'फ़ैसले को बहुत देर तक न टालें।', puja: 'lakshmi' },
  { lord: 'मंगल', deity: 'हनुमान जी', day: 'मंगलवार', color: 'लाल', mantra: 'ॐ अं अंगारकाय नमः', nature: 'गहरे सोचने वाले, दृढ़ निश्चयी और वफ़ादार।', care: 'शक और गुस्से को मन में जगह न दें।', puja: 'sundarkand' },
  { lord: 'गुरु (बृहस्पति)', deity: 'भगवान विष्णु', day: 'गुरुवार', color: 'पीला', mantra: 'ॐ बृं बृहस्पतये नमः', nature: 'आशावादी, धर्म और ज्ञान में रुचि रखने वाले।', care: 'सोच-समझकर वादा करें।', puja: 'satyanarayan' },
  { lord: 'शनि', deity: 'शनि देव, हनुमान जी', day: 'शनिवार', color: 'नीला, काला', mantra: 'ॐ शं शनैश्चराय नमः', nature: 'अनुशासित, मेहनती और धीरे पर पक्के।', care: 'काम के साथ आराम और परिवार को भी समय दें।', puja: 'sundarkand' },
  { lord: 'शनि', deity: 'शनि देव, हनुमान जी', day: 'शनिवार', color: 'नीला', mantra: 'ॐ शं शनैश्चराय नमः', nature: 'नए विचारों वाले, मित्रवत और समाज के लिए सोचने वाले।', care: 'अपनों से दूरी न बनने दें।', puja: 'sundarkand' },
  { lord: 'गुरु (बृहस्पति)', deity: 'भगवान विष्णु', day: 'गुरुवार', color: 'पीला', mantra: 'ॐ बृं बृहस्पतये नमः', nature: 'दयालु, कल्पनाशील और आध्यात्मिक।', care: 'भावनाओं के साथ व्यावहारिक भी रहें।', puja: 'satyanarayan' },
];

const NAK_LORDS = ['केतु', 'शुक्र', 'सूर्य', 'चंद्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'];
const NAK_DEITY = ['अश्विनी कुमार', 'यम', 'अग्नि', 'ब्रह्मा', 'सोम (चंद्र)', 'रुद्र', 'अदिति', 'बृहस्पति', 'नाग देवता', 'पितर', 'भग', 'अर्यमा', 'सविता (सूर्य)', 'विश्वकर्मा', 'वायु', 'इंद्र-अग्नि', 'मित्र', 'इंद्र', 'निऋति', 'अप (जल)', 'विश्वेदेव', 'विष्णु', 'अष्ट वसु', 'वरुण', 'अजैकपाद', 'अहिर्बुध्न्य', 'पूषा'];
// Traditional first syllables for a name, one per pada (4 per nakshatra).
const NAAM_AKSHAR = [
  ['चू', 'चे', 'चो', 'ला'], ['ली', 'लू', 'ले', 'लो'], ['अ', 'ई', 'उ', 'ए'], ['ओ', 'वा', 'वी', 'वू'], ['वे', 'वो', 'का', 'की'],
  ['कू', 'घ', 'ङ', 'छ'], ['के', 'को', 'हा', 'ही'], ['हू', 'हे', 'हो', 'डा'], ['डी', 'डू', 'डे', 'डो'], ['मा', 'मी', 'मू', 'मे'],
  ['मो', 'टा', 'टी', 'टू'], ['टे', 'टो', 'पा', 'पी'], ['पू', 'ष', 'ण', 'ठ'], ['पे', 'पो', 'रा', 'री'], ['रू', 'रे', 'रो', 'ता'],
  ['ती', 'तू', 'ते', 'तो'], ['ना', 'नी', 'नू', 'ने'], ['नो', 'या', 'यी', 'यू'], ['ये', 'यो', 'भा', 'भी'], ['भू', 'धा', 'फा', 'ढा'],
  ['भे', 'भो', 'जा', 'जी'], ['खी', 'खू', 'खे', 'खो'], ['गा', 'गी', 'गू', 'गे'], ['गो', 'सा', 'सी', 'सू'], ['से', 'सो', 'दा', 'दी'],
  ['दू', 'थ', 'झ', 'ञ'], ['दे', 'दो', 'चा', 'ची'],
];

export type Level = 'good' | 'ok' | 'care';
export type Reading = {
  rashi: string; rashiInfo: RashiInfo;
  nakshatra: string; pada: number; nakLord: string; nakDeity: string; akshar: string;
  sunRashi: string; lagna: string | null; nakshatraSure: boolean;
  today: { level: Level; title: string; moonText: string; taraText: string; tips: string[] };
};

export function readingFor(b: BirthStars, now: Date = new Date()): Reading {
  const info = RASHI_INFO[b.moonRashi];
  const m = moonNow(now);

  // Chandra bala: today's Moon counted from the birth (janma) rashi.
  const house = ((m.rashi - b.moonRashi + 12) % 12) + 1;
  const chandra: Level = [1, 3, 6, 7, 10, 11].includes(house) ? 'good' : [4, 8, 12].includes(house) ? 'care' : 'ok';
  // Tara bala: today's nakshatra counted from the birth nakshatra, in groups of 9.
  const tara = (((m.nakshatra - b.nakshatra + 27) % 27) % 9) + 1;
  const taraLevel: Level = [2, 4, 6, 8, 9].includes(tara) ? 'good' : [3, 5, 7].includes(tara) ? 'care' : 'ok';
  const TARA_GOOD: Record<number, string> = { 2: 'संपत तारा', 4: 'क्षेम तारा', 6: 'साधक तारा', 8: 'मित्र तारा', 9: 'परम मित्र तारा' };

  const score = (chandra === 'good' ? 1 : chandra === 'care' ? -1 : 0) + (taraLevel === 'good' ? 1 : taraLevel === 'care' ? -1 : 0);
  const level: Level = score >= 1 ? 'good' : score <= -1 ? 'care' : 'ok';
  const title = level === 'good' ? 'आज का दिन आपके लिए शुभ है' : level === 'care' ? 'आज धैर्य और सावधानी का दिन है' : 'आज का दिन सामान्य है';
  const tips =
    level === 'good'
      ? ['नया काम या शुभ शुरुआत के लिए अच्छा दिन', `${info.deity} का स्मरण करके दिन शुरू करें`]
      : level === 'care'
        ? ['बड़ा नया काम किसी और दिन शुरू करें', `${info.mantra} का 11 बार जाप करें`, 'बहस से बचें, शांत रहें']
        : ['रोज़ के काम मन लगाकर करें', `${info.day} को ${info.deity} की पूजा करें`];

  return {
    rashi: RASHIS[b.moonRashi], rashiInfo: info,
    nakshatra: NAKSHATRAS[b.nakshatra], pada: b.pada,
    nakLord: NAK_LORDS[b.nakshatra % 9], nakDeity: NAK_DEITY[b.nakshatra],
    akshar: NAAM_AKSHAR[b.nakshatra][b.pada - 1],
    sunRashi: RASHIS[b.sunRashi], lagna: b.lagna === null ? null : RASHIS[b.lagna], nakshatraSure: b.nakshatraSure,
    today: {
      level, title,
      moonText: `आज चंद्रमा ${RASHIS[m.rashi]} राशि में है, आपकी राशि से ${house}वें भाव में (${chandra === 'good' ? 'अनुकूल' : chandra === 'care' ? 'कम अनुकूल' : 'मध्यम'})।`,
      taraText: `आज का नक्षत्र ${NAKSHATRAS[m.nakshatra]} है: ${taraLevel === 'good' ? `${TARA_GOOD[tara]}, अनुकूल` : taraLevel === 'care' ? 'कम अनुकूल तारा' : 'जन्म तारा, मध्यम'}।`,
      tips,
    },
  };
}
