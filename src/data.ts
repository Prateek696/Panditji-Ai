// SAMPLE content for the demo. Every vidhi, mantra and samagri list here must be
// verified by the team against the granths before launch. In the real app this
// comes from the verified puja-script database, never from the LLM.

export const LANGUAGES = [
  { id: 'hi', native: 'हिंदी', en: 'Hindi' },
  { id: 'en', native: 'English', en: 'English' },
  { id: 'mr', native: 'मराठी', en: 'Marathi' },
  { id: 'ta', native: 'தமிழ்', en: 'Tamil' },
  { id: 'te', native: 'తెలుగు', en: 'Telugu' },
  { id: 'kn', native: 'ಕನ್ನಡ', en: 'Kannada' },
  { id: 'bn', native: 'বাংলা', en: 'Bengali' },
  { id: 'gu', native: 'ગુજરાતી', en: 'Gujarati' },
];

// Common gotras (sample list, religious team to review). hi = shown, en = for search in English.
export const GOTRAS: { hi: string; en: string }[] = [
  { hi: 'कश्यप', en: 'Kashyap' }, { hi: 'भारद्वाज', en: 'Bharadwaj' }, { hi: 'वशिष्ठ', en: 'Vashishtha' },
  { hi: 'गौतम', en: 'Gautam' }, { hi: 'वत्स', en: 'Vatsa' }, { hi: 'शांडिल्य', en: 'Shandilya' },
  { hi: 'गर्ग', en: 'Garg' }, { hi: 'अत्रि', en: 'Atri' }, { hi: 'विश्वामित्र', en: 'Vishwamitra' },
  { hi: 'जमदग्नि', en: 'Jamadagni' }, { hi: 'अगस्त्य', en: 'Agastya' }, { hi: 'कौशिक', en: 'Kaushik' },
  { hi: 'पराशर', en: 'Parashar' }, { hi: 'सांकृत्य', en: 'Sankritya' }, { hi: 'कात्यायन', en: 'Katyayan' },
  { hi: 'मुद्गल', en: 'Mudgal' }, { hi: 'उपमन्यु', en: 'Upamanyu' }, { hi: 'कौंडिन्य', en: 'Kaundinya' },
  { hi: 'धनंजय', en: 'Dhananjay' }, { hi: 'अंगिरस', en: 'Angiras' }, { hi: 'भार्गव', en: 'Bhargav' },
  { hi: 'हरित', en: 'Harit' }, { hi: 'कपिल', en: 'Kapil' }, { hi: 'सावर्ण्य', en: 'Savarnya' },
  { hi: 'शौनक', en: 'Shaunak' }, { hi: 'आत्रेय', en: 'Atreya' }, { hi: 'गालव', en: 'Galav' },
  { hi: 'कुत्स', en: 'Kutsa' },
];

// Traditional rule: when the gotra is not known, Kashyap gotra is taken for sankalp
// ("गोत्रस्य त्वपरिज्ञाने काश्यपं गोत्रमुच्यते"). Religious team to confirm wording.
export const DEFAULT_GOTRA = 'कश्यप';

// How the user's gotra was set: picked from the list, typed, defaulted (don't know), or skipped.
export type GotraChoice = { name: string; how: 'list' | 'own' | 'default' } | { name: null; how: 'skipped' };

import type { PujaIconId } from './components/PujaIcon';

export const PUJAS: { id: PujaIconId; name: string; color: string }[] = [
  { id: 'satyanarayan', name: 'सत्यनारायण', color: '#F59E0B' },
  { id: 'ganesh', name: 'गणेश पूजा', color: '#EA580C' },
  { id: 'lakshmi', name: 'लक्ष्मी पूजा', color: '#DB2777' },
  { id: 'rudrabhishek', name: 'रुद्राभिषेक', color: '#2563EB' },
  { id: 'griha_pravesh', name: 'गृह प्रवेश', color: '#16A34A' },
  { id: 'havan', name: 'हवन', color: '#B91C1C' },
];

// Display name of every puja in the app (Home grid ones and the Finder ones).
export const PUJA_NAMES: Record<PujaIconId, string> = {
  satyanarayan: 'सत्यनारायण पूजा', ganesh: 'गणेश पूजा', lakshmi: 'लक्ष्मी पूजा', rudrabhishek: 'रुद्राभिषेक',
  griha_pravesh: 'गृह प्रवेश', havan: 'हवन', diya: 'गणेश-लक्ष्मी पूजन', namkaran: 'नामकरण संस्कार',
  saraswati: 'सरस्वती पूजा', sundarkand: 'सुंदरकांड पाठ',
  navgrah: 'नवग्रह शांति पूजा', shani: 'शनि शांति पूजा', kaalsarp: 'कालसर्प दोष शांति पूजा',
};

export const SITUATIONS: { id: string; label: string; icon: PujaIconId; puja: string; why: string }[] = [
  { id: 'new_shop', label: 'नई दुकान', icon: 'diya', puja: 'गणेश-लक्ष्मी पूजन', why: 'नए काम की शुभ शुरुआत के लिए गणेश जी और लक्ष्मी जी का पूजन किया जाता है।' },
  { id: 'new_home', label: 'नया घर', icon: 'griha_pravesh', puja: 'गृह प्रवेश + वास्तु शांति', why: 'नए घर में प्रवेश से पहले मंगल कामना के लिए।' },
  { id: 'baby', label: 'बच्चे का जन्म', icon: 'namkaran', puja: 'नामकरण संस्कार', why: 'जन्म के 11वें या 12वें दिन बच्चे का नाम रखने का संस्कार।' },
  { id: 'exam', label: 'परीक्षा', icon: 'saraswati', puja: 'सरस्वती पूजा', why: 'पढ़ाई और परीक्षा से पहले माँ सरस्वती का आशीर्वाद।' },
  { id: 'peace', label: 'मन अशांत है', icon: 'sundarkand', puja: 'सुंदरकांड पाठ', why: 'घर में शांति और मन को स्थिर करने के लिए।' },
];

export const SAMAGRI = [
  { id: 'roli', name: 'रोली' },
  { id: 'akshat', name: 'अक्षत (चावल)' },
  { id: 'phool', name: 'फूल' },
  { id: 'nariyal', name: 'नारियल' },
  { id: 'kalash', name: 'कलश' },
  { id: 'deepak', name: 'दीपक' },
  { id: 'ghee', name: 'घी' },
  { id: 'paan', name: 'पान के पत्ते' },
];

// English puja names, for searching shops (they search better in English).
export const PUJA_EN: Record<PujaIconId, string> = {
  satyanarayan: 'Satyanarayan', ganesh: 'Ganesh', lakshmi: 'Lakshmi', rudrabhishek: 'Rudrabhishek',
  griha_pravesh: 'Griha Pravesh', havan: 'Havan', diya: 'Diwali Lakshmi Ganesh', namkaran: 'Namkaran',
  saraswati: 'Saraswati', sundarkand: 'Hanuman',
  navgrah: 'Navgrah Shanti', shani: 'Shani Puja', kaalsarp: 'Kaal Sarp Dosh Puja',
};

// Where to order samagri. Each link is https: Android opens the shop's app when it is
// installed (app links) and the website when it is not. `q` is the search text.
// WhatsApp opens a chat picker with the list of items still needed, to send to anyone.
export const SHOPS: { name: string; color: string; sub: string; url: (q: string, list: string) => string }[] = [
  { name: 'Blinkit', color: '#FACC15', sub: '10 मिनट में', url: (q) => `https://blinkit.com/s/?q=${encodeURIComponent(q)}` },
  { name: 'Zepto', color: '#7C3AED', sub: '10 मिनट में', url: (q) => `https://www.zeptonow.com/search?query=${encodeURIComponent(q)}` },
  { name: 'Swiggy Instamart', color: '#F97316', sub: 'जल्दी डिलीवरी', url: (q) => `https://www.swiggy.com/instamart/search?query=${encodeURIComponent(q)}` },
  { name: 'Amazon', color: '#1C1917', sub: 'पूरी पूजा किट', url: (q) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}` },
  { name: 'WhatsApp पर सूची भेजें', color: '#16A34A', sub: 'किसी को भी भेजें', url: (_q, list) => `https://wa.me/?text=${encodeURIComponent(list)}` },
];

export type Step = {
  name: string;
  say: string;
  mantra?: string;
  roman?: string;
  repeat: boolean; // comes from the puja script, never from the LLM
};

export const STEPS: Step[] = [
  { name: 'पवित्रीकरण', say: 'दाहिने हाथ में थोड़ा जल लीजिए और अपने ऊपर छिड़किए।', repeat: false },
  { name: 'संकल्प', say: 'हाथ में जल, अक्षत और फूल लीजिए। मैं आपका संकल्प बोलूँगा, आप बस सुनिए।', mantra: '[संकल्प पाठ]', roman: 'Ramesh ji · [gotra] · [city]', repeat: false },
  { name: 'गणेश पूजन', say: 'अब हाथ जोड़कर मेरे साथ यह मंत्र बोलिए।', mantra: 'ॐ गं गणपतये नमः', roman: 'Om Gam Ganapataye Namah', repeat: true },
  { name: 'आरती', say: 'दीपक जलाइए और धीरे-धीरे आरती घुमाइए। आँचल और कपड़े दीपक से दूर रखें।', repeat: false },
];
