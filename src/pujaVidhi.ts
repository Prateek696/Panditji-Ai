import type { PujaIconId } from './components/PujaIcon';
import { AARTI_FOR, type Aarti } from './aarti';

// SAMPLE vidhi and samagri. Must be checked by the religious-content team before launch.
//
// Rule: the samagri list is BUILT FROM the vidhi. Every stage names the items it uses,
// and the list is every item of every stage. So no item is listed without a stage,
// and no stage uses an item that is missing from the list.

export type ItemId = keyof typeof ITEMS;
type ItemDef = { name: string; qty: string; optional?: boolean };

export const ITEMS = {
  // place and seat
  chowki: { name: 'चौकी या पाटा', qty: '1' },
  laal_kapda: { name: 'लाल कपड़ा (चौकी के लिए)', qty: '1.25 मीटर' },
  peela_kapda: { name: 'पीला कपड़ा (चौकी के लिए)', qty: '1.25 मीटर' },
  safed_kapda: { name: 'सफ़ेद या पीला कपड़ा (चौकी के लिए)', qty: '1.25 मीटर' },
  aasan: { name: 'आसन (बैठने के लिए)', qty: '2' },
  rangoli: { name: 'रंगोली या आटा (चौक बनाने के लिए)', qty: 'थोड़ा', optional: true },
  // purification
  lota_jal: { name: 'तांबे का लोटा और साफ़ जल', qty: '1' },
  gangajal: { name: 'गंगाजल', qty: '1 छोटी बोतल' },
  panchpatra: { name: 'पंचपात्र और आचमनी (या कटोरी-चम्मच)', qty: '1' },
  kusha: { name: 'कुशा (पवित्री)', qty: '2', optional: true },
  // marks and threads
  roli: { name: 'रोली / कुमकुम', qty: '1 पैकेट' },
  haldi: { name: 'हल्दी', qty: '1 पैकेट' },
  chandan: { name: 'चंदन', qty: '1 डिब्बी' },
  sindoor: { name: 'सिंदूर', qty: '1 डिब्बी' },
  abir_gulal: { name: 'अबीर-गुलाल', qty: '1 पैकेट', optional: true },
  akshat: { name: 'अक्षत (बिना टूटे चावल)', qty: '250 ग्राम' },
  moli: { name: 'मौली / कलावा', qty: '1 लच्छी' },
  janeu: { name: 'जनेऊ', qty: '2' },
  itra: { name: 'इत्र', qty: '1 छोटी शीशी', optional: true },
  // tambool and dakshina
  supari: { name: 'साबुत सुपारी', qty: '11' },
  paan: { name: 'पान के पत्ते (डंठल वाले)', qty: '11' },
  laung: { name: 'लौंग', qty: '1 पैकेट' },
  ilaichi: { name: 'छोटी इलायची', qty: '1 पैकेट' },
  sikke: { name: 'सिक्के', qty: '11' },
  dakshina: { name: 'दक्षिणा (श्रद्धा अनुसार)', qty: '—' },
  // flowers and leaves
  phool: { name: 'खुले फूल', qty: '250 ग्राम' },
  phool_mala: { name: 'फूल माला', qty: '2' },
  laal_phool: { name: 'लाल फूल (गुड़हल)', qty: '11' },
  peele_phool: { name: 'पीले फूल (गेंदा)', qty: '250 ग्राम' },
  kamal: { name: 'कमल का फूल', qty: '1–5', optional: true },
  durva: { name: 'दूर्वा घास', qty: '21 गाँठ' },
  tulsi: { name: 'तुलसी दल', qty: '11 पत्ते' },
  bel_patra: { name: 'बेलपत्र (तीन पत्ती वाले)', qty: '21' },
  dhatura: { name: 'धतूरा', qty: '1–2', optional: true },
  aak_phool: { name: 'आक के फूल', qty: '5', optional: true },
  aam_patte: { name: 'आम के पत्ते', qty: '5 (तोरण हो तो 11 और)' },
  kele_patte: { name: 'केले के पत्ते / खंभे (मंडप के लिए)', qty: '4', optional: true },
  // kalash
  kalash: { name: 'कलश (तांबे या मिट्टी का)', qty: '1' },
  nariyal: { name: 'जटा वाला नारियल', qty: '2' },
  gola: { name: 'सूखा नारियल (गोला) — पूर्णाहुति के लिए', qty: '1' },
  // lamp and aarti
  deepak: { name: 'दीपक (पीतल या मिट्टी)', qty: '2' },
  diye_11: { name: 'मिट्टी के दीये', qty: '11 या 21' },
  ghee: { name: 'देसी घी', qty: '250 ग्राम' },
  til_tel: { name: 'तिल का तेल', qty: '200 मि.ली.', optional: true },
  chameli_tel: { name: 'चमेली का तेल', qty: '1 छोटी शीशी' },
  rui_batti: { name: 'रुई की बत्ती (गोल और लंबी)', qty: '1 पैकेट' },
  maachis: { name: 'माचिस', qty: '1' },
  dhoop: { name: 'धूप / अगरबत्ती', qty: '1 पैकेट' },
  kapur: { name: 'कपूर', qty: '1 पैकेट' },
  aarti_thali: { name: 'आरती की थाली', qty: '1' },
  ghanti: { name: 'घंटी', qty: '1' },
  shankh: { name: 'शंख', qty: '1', optional: true },
  // panchamrit and bhog
  doodh: { name: 'कच्चा दूध', qty: '500 मि.ली.' },
  doodh_abhishek: { name: 'कच्चा दूध (अभिषेक के लिए)', qty: '1–2 लीटर' },
  dahi: { name: 'दही', qty: '200 ग्राम' },
  shahad: { name: 'शहद', qty: '100 ग्राम' },
  shakkar: { name: 'शक्कर / बूरा', qty: '250 ग्राम' },
  ganne_ras: { name: 'गन्ने का रस', qty: '1 गिलास', optional: true },
  phal: { name: 'मौसमी फल (5 प्रकार)', qty: '5' },
  kele: { name: 'केले', qty: '1 दर्जन' },
  mithai: { name: 'मिठाई (भोग के लिए)', qty: '250 ग्राम' },
  modak: { name: 'मोदक या बेसन के लड्डू', qty: '21' },
  panjiri: { name: 'पंजीरी (आटा/सूजी, घी, बूरा) — प्रसाद', qty: '500 ग्राम' },
  kheel_batashe: { name: 'खील और बताशे', qty: '250 ग्राम' },
  gud_chana: { name: 'गुड़-चना या बूंदी के लड्डू', qty: '250 ग्राम' },
  peeli_mithai: { name: 'पीली मिठाई (बूंदी / केसर हलवा)', qty: '250 ग्राम' },
  kesar: { name: 'केसर', qty: '1 चुटकी', optional: true },
  meva: { name: 'सूखे मेवे', qty: '100 ग्राम' },
  // deities and books
  ganesh_murti: { name: 'गणेश जी की मूर्ति या तस्वीर', qty: '1' },
  vishnu_murti: { name: 'सत्यनारायण / विष्णु जी की तस्वीर', qty: '1' },
  lakshmi_murti: { name: 'लक्ष्मी जी की मूर्ति या तस्वीर', qty: '1' },
  shivling: { name: 'शिवलिंग', qty: '1' },
  saraswati_murti: { name: 'माँ सरस्वती की मूर्ति या तस्वीर', qty: '1' },
  hanuman_murti: { name: 'हनुमान जी और श्री राम दरबार की तस्वीर', qty: '1' },
  katha_pustak: { name: 'सत्यनारायण कथा पुस्तक', qty: '1' },
  ramcharitmanas: { name: 'श्री रामचरितमानस (सुंदरकांड)', qty: '1' },
  kitaab_kalam: { name: 'बच्चे की किताबें और कलम', qty: '—' },
  bahi_khata: { name: 'नया बही-खाता और कलम', qty: '1' },
  // lakshmi
  kamal_gatta: { name: 'कमल गट्टा', qty: '11', optional: true },
  kaudi: { name: 'कौड़ी', qty: '5', optional: true },
  chandi_sikka: { name: 'चाँदी का सिक्का', qty: '1', optional: true },
  shringar: { name: 'श्रृंगार सामग्री (चुनरी, चूड़ी, बिंदी)', qty: '1 सेट' },
  // shiv
  bhasma: { name: 'भस्म / विभूति', qty: '1 डिब्बी' },
  abhishek_patra: { name: 'अभिषेक पात्र या श्रृंगी', qty: '1' },
  thali_badi: { name: 'बड़ी थाली (अभिषेक का जल लेने के लिए)', qty: '1' },
  rudraksha: { name: 'रुद्राक्ष माला (जाप के लिए)', qty: '1' },
  // havan
  havan_kund: { name: 'हवन कुंड', qty: '1' },
  aam_lakdi: { name: 'आम की लकड़ी (समिधा)', qty: '1 किलो' },
  havan_samagri: { name: 'हवन सामग्री (पैकेट)', qty: '500 ग्राम' },
  kale_til: { name: 'काले तिल', qty: '100 ग्राम' },
  jau: { name: 'जौ', qty: '100 ग्राम' },
  gud: { name: 'गुड़', qty: '100 ग्राम' },
  sruva: { name: 'स्रुवा (आहुति का चम्मच)', qty: '1' },
  // griha pravesh / namkaran
  naya_bartan: { name: 'नया बर्तन (दूध उबालने के लिए)', qty: '1' },
  chawal_thali: { name: 'थाली में चावल (नाम लिखने के लिए)', qty: '1' },
  sona_chandi: { name: 'सोने या चाँदी की अंगूठी / सिक्का', qty: '1', optional: true },
  baby_kapde: { name: 'बच्चे के नए कपड़े', qty: '1 जोड़ी' },
  // navgrah
  navgrah_vastra: { name: 'नौ ग्रहों के रंग के कपड़े के टुकड़े (लाल, सफ़ेद, लाल, हरा, पीला, सफ़ेद, काला, नीला, भूरा)', qty: '9 टुकड़े' },
  navdhanya: { name: 'नवधान्य: गेहूँ, चावल, लाल मसूर, साबुत मूँग, चना दाल, सफ़ेद सेम (राजमा), काले तिल, साबुत उड़द, कुलथी', qty: 'हर एक 50–100 ग्राम' },
  navgrah_samidha: { name: 'नवग्रह समिधा (आक, पलाश, खैर, अपामार्ग, पीपल, गूलर, शमी, दूर्वा, कुशा) — न मिले तो आम की लकड़ी', qty: '1 पैकेट', optional: true },
  // shani
  kala_kapda: { name: 'काला या नीला कपड़ा (चौकी के लिए)', qty: '1.25 मीटर' },
  shani_murti: { name: 'शनि देव की तस्वीर', qty: '1' },
  hanuman_chitra: { name: 'हनुमान जी की तस्वीर', qty: '1' },
  hanuman_chalisa: { name: 'हनुमान चालीसा (पुस्तक या फ़ोन में)', qty: '1', optional: true },
  sarson_tel: { name: 'सरसों का तेल', qty: '250 मि.ली.' },
  neele_phool: { name: 'नीले फूल (अपराजिता) या कोई गहरे रंग के फूल', qty: '11' },
  shami_patte: { name: 'शमी के पत्ते', qty: '11', optional: true },
  urad: { name: 'साबुत काली उड़द', qty: '250 ग्राम' },
  til_laddu: { name: 'तिल-गुड़ के लड्डू (भोग के लिए)', qty: '250 ग्राम' },
  loha_katori: { name: 'लोहे या स्टील की कटोरी (छाया दान के लिए)', qty: '1' },
  kala_kambal: { name: 'काला कंबल या काला कपड़ा (दान के लिए)', qty: '1', optional: true },
  lohe_ki_keel: { name: 'लोहे की कील या छल्ला (दान के लिए)', qty: '1', optional: true },
  // kaalsarp
  naag_jodi: { name: 'चाँदी या तांबे के नाग-नागिन का जोड़ा', qty: '1 जोड़ा' },
} satisfies Record<string, ItemDef>;

export type Stage = {
  name: string;
  do: string; // what to do, in simple words. {name} and {gotra} are filled in.
  items: ItemId[];
  mantra?: string;
  roman?: string;
  repeat?: boolean; // user repeats the mantra aloud
  aarti?: Aarti[]; // the aarti text(s) to sing at this step
};

// ---- shared stages ----
const tayari = (cloth: ItemId, murti: ItemId[]): Stage => ({
  name: 'तैयारी',
  do: 'पूजा की जगह साफ़ करें। चौकी पर कपड़ा बिछाएँ, भगवान की मूर्ति या तस्वीर रखें और पूर्व या उत्तर की ओर मुँह करके आसन पर बैठें।',
  items: ['chowki', cloth, ...murti, 'aasan', 'rangoli'],
});
const pavitri: Stage = {
  name: 'पवित्रीकरण और आचमन',
  do: 'बाएँ हाथ में जल लेकर दाएँ हाथ से अपने ऊपर और पूजा सामग्री पर छिड़कें। फिर तीन बार थोड़ा जल पीकर आचमन करें।',
  items: ['lota_jal', 'gangajal', 'panchpatra', 'kusha'],
  mantra: 'ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा',
  roman: 'Om apavitrah pavitro va sarvavastham gato\'pi va',
};
const deep: Stage = {
  name: 'दीप प्रज्वलन',
  do: 'घी का दीपक जलाकर भगवान के दाईं ओर रखें। धूप या अगरबत्ती भी जलाएँ। दीपक पूरी पूजा में जलता रहे।',
  items: ['deepak', 'ghee', 'rui_batti', 'maachis', 'dhoop'],
};
const sankalp = (purpose: string): Stage => ({
  name: 'संकल्प',
  do: `दाएँ हाथ में जल, अक्षत, फूल, सुपारी और एक सिक्का लें। पंडित जी आपका संकल्प बोलेंगे: "मैं {name}, {gotra} गोत्र, ${purpose}"। फिर यह सब भगवान के आगे रख दें।`,
  items: ['lota_jal', 'akshat', 'phool', 'supari', 'sikke'],
});
const ganeshPujan: Stage = {
  name: 'गणेश पूजन',
  do: 'हर पूजा गणेश जी से शुरू होती है। गणेश जी (या मौली लपेटी सुपारी) को जल, रोली, अक्षत, दूर्वा और फूल चढ़ाएँ और लड्डू का भोग लगाएँ।',
  items: ['ganesh_murti', 'supari', 'moli', 'roli', 'akshat', 'durva', 'phool', 'modak'],
  mantra: 'ॐ गं गणपतये नमः',
  roman: 'Om Gam Ganapataye Namah',
  repeat: true,
};
const kalashSthapana: Stage = {
  name: 'कलश स्थापना',
  do: 'कलश पर रोली से स्वास्तिक बनाएँ और गले में मौली बाँधें। उसमें जल, गंगाजल, सुपारी, सिक्का, हल्दी और अक्षत डालें। ऊपर आम के पत्ते रखें और उन पर मौली लपेटा नारियल रखें।',
  items: ['kalash', 'roli', 'moli', 'lota_jal', 'gangajal', 'supari', 'sikke', 'haldi', 'akshat', 'aam_patte', 'nariyal'],
};
const upachar = (deity: string, extra: ItemId[], note = ''): Stage => ({
  name: `${deity} पूजन`,
  do: `${deity} को क्रम से अर्पित करें: जल से स्नान, पंचामृत स्नान, फिर शुद्ध जल। वस्त्र या मौली, जनेऊ, चंदन, रोली, अक्षत, फूल और माला चढ़ाएँ। ${note}`.trim(),
  items: ['lota_jal', 'doodh', 'dahi', 'ghee', 'shahad', 'shakkar', 'moli', 'janeu', 'chandan', 'roli', 'akshat', 'phool', 'phool_mala', 'itra', ...extra],
});
const bhog = (extra: ItemId[]): Stage => ({
  name: 'भोग और तांबूल',
  do: 'भगवान को भोग लगाएँ और फल चढ़ाएँ। फिर पान के पत्ते पर सुपारी, लौंग और इलायची रखकर तांबूल अर्पित करें और दक्षिणा रखें।',
  items: [...extra, 'phal', 'paan', 'supari', 'laung', 'ilaichi', 'dakshina'],
});
const aartiBase: Stage = {
  name: 'आरती',
  do: 'थाली में दीपक और कपूर जलाकर घंटी बजाते हुए धीरे-धीरे आरती घुमाएँ। आँचल और कपड़े आग से दूर रखें।',
  items: ['aarti_thali', 'deepak', 'ghee', 'rui_batti', 'kapur', 'maachis', 'ghanti', 'shankh'],
};
const aarti = (id: PujaIconId): Stage => ({ ...aartiBase, aarti: AARTI_FOR[id] });
const pushpanjali: Stage = {
  name: 'पुष्पांजलि और क्षमा प्रार्थना',
  do: 'दोनों हाथों में फूल लेकर भगवान को अर्पित करें, परिक्रमा करें और पूजा में हुई किसी भी भूल के लिए क्षमा माँगें।',
  items: ['phool'],
};
const prasad = (what: ItemId[]): Stage => ({
  name: 'प्रसाद वितरण',
  do: 'भोग लगा प्रसाद सबसे पहले परिवार के बड़ों को दें, फिर सबको बाँटें।',
  items: what,
});

export const VIDHI: Record<PujaIconId, Stage[]> = {
  satyanarayan: [
    tayari('peela_kapda', ['vishnu_murti', 'kele_patte']),
    pavitri, deep,
    sankalp('भगवान सत्यनारायण की प्रसन्नता के लिए यह पूजा और कथा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { ...upachar('सत्यनारायण भगवान', ['tulsi', 'peele_phool'], 'हर भोग पर तुलसी दल ज़रूर रखें।'), mantra: 'ॐ नमो भगवते वासुदेवाय', roman: 'Om Namo Bhagavate Vasudevaya', repeat: true },
    { name: 'सत्यनारायण कथा', do: 'हाथ में अक्षत और फूल लेकर कथा के पाँचों अध्याय सुनें। हर अध्याय के बाद शंख या घंटी बजाएँ और अक्षत-फूल भगवान को चढ़ाएँ।', items: ['katha_pustak', 'akshat', 'phool', 'shankh', 'ghanti'] },
    bhog(['panjiri', 'kele', 'meva', 'tulsi']),
    aarti('satyanarayan'), pushpanjali,
    prasad(['panjiri', 'kele', 'doodh', 'dahi', 'shahad', 'shakkar', 'ghee', 'tulsi']),
  ],
  ganesh: [
    tayari('laal_kapda', ['ganesh_murti']),
    pavitri, deep,
    sankalp('गणेश जी की कृपा से सब काम निर्विघ्न हों, इस भावना से यह पूजा कर रहा हूँ'),
    kalashSthapana,
    { ...upachar('गणेश जी', ['sindoor', 'abir_gulal', 'laal_phool', 'durva'], 'सिंदूर का तिलक लगाएँ और 21 दूर्वा चढ़ाएँ। गणेश जी को तुलसी नहीं चढ़ाई जाती।'), mantra: 'ॐ गं गणपतये नमः', roman: 'Om Gam Ganapataye Namah', repeat: true },
    { name: 'मंत्र जाप', do: 'हाथ जोड़कर पंडित जी के साथ मंत्र 21 बार बोलें।', items: [], mantra: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ', roman: 'Vakratunda Mahakaya Suryakoti Samaprabha', repeat: true },
    bhog(['modak']),
    aarti('ganesh'), pushpanjali,
    prasad(['modak', 'phal']),
  ],
  lakshmi: [
    tayari('laal_kapda', ['ganesh_murti', 'lakshmi_murti', 'rangoli']),
    pavitri,
    { ...deep, do: 'घी का बड़ा दीपक जलाएँ और घर के द्वार, आँगन और कोनों के लिए 11 या 21 दीये तैयार रखें।', items: [...deep.items, 'diye_11', 'til_tel'] },
    sankalp('माँ लक्ष्मी की कृपा और घर में सुख-समृद्धि की कामना से यह पूजा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { ...upachar('लक्ष्मी जी', ['sindoor', 'shringar', 'kamal', 'kamal_gatta', 'kaudi', 'chandi_sikka', 'haldi'], 'कुमकुम और सिंदूर लगाएँ, श्रृंगार सामग्री और कमल का फूल अर्पित करें। कमल गट्टा, कौड़ी और चाँदी का सिक्का चौकी पर रखें।'), mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', roman: 'Om Shreem Mahalakshmyai Namah', repeat: true },
    { name: 'बही-खाता और तिजोरी पूजन', do: 'नए बही-खाते और तिजोरी पर रोली से स्वास्तिक बनाएँ, मौली बाँधें और अक्षत-फूल चढ़ाएँ।', items: ['bahi_khata', 'roli', 'moli', 'akshat', 'phool'] },
    bhog(['kheel_batashe', 'mithai']),
    aarti('lakshmi'),
    { name: 'दीप दान', do: 'आरती के दीपक से 11 या 21 दीये जलाकर घर के द्वार, आँगन, रसोई और तुलसी के पास रखें।', items: ['diye_11', 'ghee', 'til_tel', 'rui_batti'] },
    pushpanjali,
    prasad(['kheel_batashe', 'mithai', 'phal']),
  ],
  rudrabhishek: [
    tayari('safed_kapda', ['shivling', 'thali_badi']),
    pavitri, deep,
    sankalp('भगवान शिव के रुद्राभिषेक द्वारा परिवार की शांति और कल्याण के लिए यह पूजा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { name: 'रुद्र अभिषेक', do: 'शिवलिंग को थाली में रखकर अभिषेक पात्र से धीरे-धीरे क्रम से चढ़ाएँ: जल, गंगाजल, दूध, दही, घी, शहद, शक्कर और गन्ने का रस। बीच-बीच में शुद्ध जल चढ़ाएँ। पूरे समय मंत्र बोलते रहें।', items: ['abhishek_patra', 'lota_jal', 'gangajal', 'doodh_abhishek', 'dahi', 'ghee', 'shahad', 'shakkar', 'ganne_ras', 'thali_badi'], mantra: 'ॐ नमः शिवाय', roman: 'Om Namah Shivaya', repeat: true },
    { name: 'शिव श्रृंगार', do: 'शिवलिंग को पोंछकर चंदन और भस्म का त्रिपुंड लगाएँ। जनेऊ, अक्षत, बेलपत्र (चिकनी तरफ़ नीचे), धतूरा और आक के फूल चढ़ाएँ। शिव जी को हल्दी और सिंदूर नहीं चढ़ाते।', items: ['chandan', 'bhasma', 'janeu', 'akshat', 'bel_patra', 'dhatura', 'aak_phool', 'phool_mala'] },
    { name: 'मंत्र जाप', do: 'रुद्राक्ष माला से "ॐ नमः शिवाय" का 108 बार जाप करें।', items: ['rudraksha'], mantra: 'ॐ नमः शिवाय', roman: 'Om Namah Shivaya', repeat: true },
    bhog(['mithai']),
    aarti('rudrabhishek'), pushpanjali,
    prasad(['mithai', 'phal']),
  ],
  griha_pravesh: [
    { name: 'द्वार पूजन', do: 'मुख्य द्वार पर आम के पत्तों का तोरण बाँधें, रंगोली बनाएँ और द्वार के दोनों ओर रोली-हल्दी से स्वास्तिक बनाएँ।', items: ['aam_patte', 'moli', 'rangoli', 'roli', 'haldi'] },
    { name: 'कलश के साथ प्रवेश', do: 'घर की स्वामिनी जल भरा कलश (आम के पत्ते और नारियल के साथ) लेकर पहले दायाँ पैर अंदर रखें। साथ में परिवार मंगल गीत या शंख बजाए।', items: ['kalash', 'lota_jal', 'gangajal', 'aam_patte', 'nariyal', 'moli', 'shankh'] },
    tayari('peela_kapda', ['ganesh_murti']),
    pavitri, deep,
    sankalp('नए घर में सुख, शांति और मंगल के लिए गृह प्रवेश और वास्तु पूजा कर रहा हूँ'),
    ganeshPujan,
    { name: 'वास्तु पूजन', do: 'घर के बीच (ब्रह्म स्थान) में अक्षत का छोटा ढेर बनाकर उस पर सुपारी रखें। रोली, फूल, जल चढ़ाएँ और घर के हर कोने में थोड़ा गंगाजल छिड़कें।', items: ['akshat', 'supari', 'roli', 'phool', 'gangajal', 'lota_jal'], mantra: 'ॐ वास्तोष्पते नमः', roman: 'Om Vastoshpate Namah', repeat: true },
    { name: 'हवन', do: 'हवन कुंड में आम की लकड़ी और कपूर से अग्नि जलाएँ। हवन सामग्री में घी, तिल, जौ मिलाकर हर "स्वाहा" पर स्रुवा से आहुति दें।', items: ['havan_kund', 'aam_lakdi', 'kapur', 'maachis', 'havan_samagri', 'ghee', 'kale_til', 'jau', 'sruva'] },
    { name: 'रसोई में दूध उबालना', do: 'नई रसोई में नए बर्तन में दूध उबालें, थोड़ा उफनने दें। उसी दूध से खीर या मीठा बनाकर भोग लगाएँ।', items: ['naya_bartan', 'doodh', 'shakkar', 'akshat'] },
    bhog(['mithai']),
    aarti('griha_pravesh'), pushpanjali,
    prasad(['mithai', 'phal']),
  ],
  havan: [
    { ...tayari('peela_kapda', ['ganesh_murti', 'havan_kund']), do: 'हवन कुंड को साफ़ जगह पर रखें, आसपास जलने वाली चीज़ें हटा दें और पास में पानी की बाल्टी रखें। पूर्व की ओर मुँह करके बैठें।' },
    pavitri, deep,
    sankalp('घर के वातावरण की शुद्धि और सबके कल्याण के लिए यह हवन कर रहा हूँ'),
    ganeshPujan,
    { name: 'अग्नि स्थापना', do: 'हवन कुंड में आम की लकड़ी सजाएँ, बीच में कपूर रखकर अग्नि जलाएँ। अग्नि को रोली, अक्षत और फूल चढ़ाकर नमस्कार करें।', items: ['havan_kund', 'aam_lakdi', 'kapur', 'maachis', 'roli', 'akshat', 'phool'] },
    { name: 'आहुति', do: 'हवन सामग्री में घी, काले तिल, जौ, चावल और गुड़ मिलाएँ। पंडित जी के हर मंत्र के अंत में "स्वाहा" बोलकर दाएँ हाथ से (अंगूठा, मध्यमा, अनामिका) आहुति डालें। घी स्रुवा से डालें।', items: ['havan_samagri', 'ghee', 'kale_til', 'jau', 'akshat', 'gud', 'sruva'], mantra: 'ॐ अग्नये स्वाहा', roman: 'Om Agnaye Swaha', repeat: true },
    { name: 'पूर्णाहुति', do: 'सूखे नारियल (गोले) में घी भरकर, मौली बाँधकर, उस पर रोली लगाएँ और सब मिलकर खड़े होकर अग्नि में अर्पित करें।', items: ['gola', 'ghee', 'moli', 'roli', 'havan_samagri'], mantra: 'ॐ पूर्णमदः पूर्णमिदं… स्वाहा', roman: 'Om Purnamadah Purnamidam… Swaha' },
    bhog(['mithai']),
    aarti('havan'), pushpanjali,
    prasad(['mithai', 'phal']),
  ],
  diya: [ // new shop: Ganesh-Lakshmi pujan
    tayari('laal_kapda', ['ganesh_murti', 'lakshmi_murti', 'rangoli']),
    { name: 'दुकान का द्वार', do: 'दुकान के द्वार पर आम के पत्तों का तोरण बाँधें और रोली-हल्दी से स्वास्तिक और "शुभ-लाभ" लिखें।', items: ['aam_patte', 'moli', 'roli', 'haldi'] },
    pavitri, deep,
    sankalp('नई दुकान और व्यापार की शुभ शुरुआत के लिए गणेश-लक्ष्मी पूजन कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { ...upachar('लक्ष्मी जी', ['sindoor', 'kamal', 'kamal_gatta', 'chandi_sikka']), mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', roman: 'Om Shreem Mahalakshmyai Namah', repeat: true },
    { name: 'बही-खाता और तिजोरी पूजन', do: 'नए बही-खाते, कलम, गल्ले और तिजोरी पर स्वास्तिक बनाएँ, मौली बाँधें और अक्षत-फूल चढ़ाएँ। पहला हिसाब "श्री" लिखकर शुरू करें।', items: ['bahi_khata', 'roli', 'moli', 'akshat', 'phool'] },
    bhog(['kheel_batashe', 'mithai']),
    aarti('diya'), pushpanjali,
    prasad(['kheel_batashe', 'mithai', 'phal']),
  ],
  namkaran: [
    tayari('peela_kapda', ['ganesh_murti']),
    { name: 'शिशु की तैयारी', do: 'शिशु को स्नान कराकर नए कपड़े पहनाएँ। माता-पिता शिशु को गोद में लेकर पूजा में बैठें।', items: ['baby_kapde'] },
    pavitri, deep,
    sankalp('अपने शिशु के नामकरण संस्कार और उसके उत्तम स्वास्थ्य के लिए यह पूजा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { name: 'छोटा हवन', do: 'छोटे हवन कुंड में अग्नि जलाकर घी और हवन सामग्री की 11 आहुतियाँ दें। शिशु को धुएँ से दूर रखें।', items: ['havan_kund', 'aam_lakdi', 'kapur', 'maachis', 'havan_samagri', 'ghee', 'sruva'] },
    { name: 'नाम लेखन', do: 'थाली में चावल फैलाएँ। पिता सोने या चाँदी की अंगूठी (या उँगली) से उस पर शिशु का नाम लिखें, फिर शिशु के दाएँ कान में धीरे से नाम बोलें।', items: ['chawal_thali', 'sona_chandi'] },
    { name: 'आशीर्वाद', do: 'शिशु के होंठ पर शहद की एक बूँद लगाएँ। बड़े लोग अक्षत और फूल से शिशु को आशीर्वाद दें।', items: ['shahad', 'akshat', 'phool'] },
    bhog(['mithai']),
    aarti('namkaran'),
    prasad(['mithai', 'phal']),
  ],
  saraswati: [
    tayari('safed_kapda', ['saraswati_murti']),
    pavitri, deep,
    sankalp('विद्या और बुद्धि के लिए माँ सरस्वती की पूजा कर रहा हूँ'),
    ganeshPujan,
    { ...upachar('माँ सरस्वती', ['peele_phool', 'haldi', 'kesar'], 'पीले फूल और हल्दी-केसर मिला चंदन चढ़ाएँ।'), mantra: 'ॐ ऐं सरस्वत्यै नमः', roman: 'Om Aim Saraswatyai Namah', repeat: true },
    { name: 'पुस्तक और कलम पूजन', do: 'किताबें और कलम माँ के आगे रखें, उन पर रोली-अक्षत लगाएँ और फूल चढ़ाएँ।', items: ['kitaab_kalam', 'roli', 'akshat', 'peele_phool'] },
    bhog(['peeli_mithai']),
    aarti('saraswati'), pushpanjali,
    prasad(['peeli_mithai', 'phal']),
  ],
  sundarkand: [
    tayari('laal_kapda', ['hanuman_murti', 'ramcharitmanas']),
    pavitri, deep,
    sankalp('घर की शांति और मन की स्थिरता के लिए सुंदरकांड पाठ कर रहा हूँ'),
    ganeshPujan,
    { name: 'श्री राम और हनुमान पूजन', do: 'श्री राम दरबार और हनुमान जी को जल, चंदन, अक्षत और फूल चढ़ाएँ। हनुमान जी को चमेली के तेल में मिला सिंदूर लगाएँ और लाल फूल व माला चढ़ाएँ।', items: ['lota_jal', 'chandan', 'akshat', 'phool', 'sindoor', 'chameli_tel', 'laal_phool', 'phool_mala', 'janeu'], mantra: 'ॐ हं हनुमते नमः', roman: 'Om Ham Hanumate Namah', repeat: true },
    { name: 'सुंदरकांड पाठ', do: 'श्री रामचरितमानस से सुंदरकांड का पाठ करें या पंडित जी के साथ सुनें। हर दोहे के बाद "जय श्री राम" बोलें। पाठ के बाद हनुमान चालीसा पढ़ें।', items: ['ramcharitmanas'] },
    bhog(['gud_chana']),
    aarti('sundarkand'), pushpanjali,
    prasad(['gud_chana', 'phal']),
  ],
  navgrah: [
    tayari('safed_kapda', ['ganesh_murti']),
    pavitri, deep,
    sankalp('नवग्रहों की शांति और परिवार के कल्याण की कामना से नवग्रह शांति पूजा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { name: 'नवग्रह मंडल', do: 'चौकी पर कपड़े के ऊपर 3×3 के नौ खाने बनाएँ। बीच में सूर्य, पूर्व में शुक्र, आग्नेय (दक्षिण-पूर्व) में चंद्र, दक्षिण में मंगल, नैऋत्य (दक्षिण-पश्चिम) में राहु, पश्चिम में शनि, वायव्य (उत्तर-पश्चिम) में केतु, उत्तर में गुरु और ईशान (उत्तर-पूर्व) में बुध। हर खाने में उस ग्रह के रंग का कपड़ा, उसका अनाज और एक सुपारी रखें।', items: ['navgrah_vastra', 'navdhanya', 'supari', 'akshat', 'roli'] },
    { name: 'नवग्रह आवाहन और पूजन', do: 'एक-एक ग्रह का नाम लेकर उसकी सुपारी पर रोली, चंदन, अक्षत और उसके रंग के फूल चढ़ाएँ: "ॐ सूर्याय नमः", "ॐ चंद्राय नमः", और इसी तरह केतु तक। फिर सबको धूप दिखाएँ।', items: ['roli', 'chandan', 'akshat', 'phool', 'laal_phool', 'peele_phool', 'dhoop'], mantra: 'ॐ ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च।\nगुरुश्च शुक्रः शनिराहुकेतवः सर्वे ग्रहाः शान्तिकरा भवन्तु॥', roman: 'Om Brahma Murari Tripurantakari Bhanuh Shashi Bhumisuto Budhashcha, Gurushcha Shukrah Shani Rahu Ketavah Sarve Grahah Shantikara Bhavantu' },
    { name: 'बीज मंत्र जाप', do: 'रुद्राक्ष माला से हर ग्रह का बीज मंत्र कम से कम 11 बार बोलें (समय हो तो 108 बार)। पंडित जी हर ग्रह का मंत्र बारी-बारी से बोलेंगे।', items: ['rudraksha'], mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः\nॐ श्रां श्रीं श्रौं सः चंद्रमसे नमः\nॐ क्रां क्रीं क्रौं सः भौमाय नमः\nॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः\nॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः\nॐ द्रां द्रीं द्रौं सः शुक्राय नमः\nॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः\nॐ भ्रां भ्रीं भ्रौं सः राहवे नमः\nॐ स्रां स्रीं स्रौं सः केतवे नमः', repeat: true },
    { name: 'नवग्रह हवन', do: 'हवन कुंड में आम की लकड़ी और कपूर से अग्नि जलाएँ। हवन सामग्री में घी, काले तिल, जौ और चावल मिलाएँ। हर ग्रह के नाम से "स्वाहा" बोलकर आहुति दें; नवग्रह समिधा हो तो हर ग्रह की समिधा उसी की आहुति में डालें।', items: ['havan_kund', 'aam_lakdi', 'navgrah_samidha', 'kapur', 'maachis', 'havan_samagri', 'ghee', 'kale_til', 'jau', 'akshat', 'sruva'], mantra: 'ॐ सूर्याय स्वाहा। ॐ चंद्राय स्वाहा। ॐ भौमाय स्वाहा। ॐ बुधाय स्वाहा। ॐ गुरवे स्वाहा। ॐ शुक्राय स्वाहा। ॐ शनैश्चराय स्वाहा। ॐ राहवे स्वाहा। ॐ केतवे स्वाहा।', roman: 'Om Suryaya Swaha… Om Ketave Swaha', repeat: true },
    { name: 'पूर्णाहुति', do: 'सूखे नारियल (गोले) में घी भरकर, मौली बाँधकर, उस पर रोली लगाएँ और सब मिलकर खड़े होकर अग्नि में अर्पित करें।', items: ['gola', 'ghee', 'moli', 'roli', 'havan_samagri'], mantra: 'ॐ पूर्णमदः पूर्णमिदं… स्वाहा', roman: 'Om Purnamadah Purnamidam… Swaha' },
    bhog(['mithai']),
    aarti('navgrah'),
    { name: 'नवग्रह दान', do: 'मंडल का अनाज और कपड़े इकट्ठे करके श्रद्धा अनुसार दक्षिणा के साथ किसी मंदिर या ज़रूरतमंद को दान करें।', items: ['navdhanya', 'navgrah_vastra', 'dakshina'] },
    pushpanjali,
    prasad(['mithai', 'phal']),
  ],
  shani: [
    { ...tayari('kala_kapda', ['shani_murti', 'hanuman_chitra']), do: 'शनिवार को, हो सके तो सूर्यास्त के बाद, पूजा की जगह साफ़ करें। चौकी पर काला या नीला कपड़ा बिछाकर शनि देव और हनुमान जी की तस्वीर रखें। पश्चिम की ओर मुँह करके आसन पर बैठें।' },
    pavitri,
    { ...deep, do: 'सरसों के तेल का दीपक जलाकर शनि देव के आगे रखें। धूप या अगरबत्ती भी जलाएँ। दीपक पूरी पूजा में जलता रहे।', items: ['deepak', 'sarson_tel', 'rui_batti', 'maachis', 'dhoop'] },
    sankalp('शनि देव की शांति और मन की स्थिरता के लिए शनि शांति पूजा कर रहा हूँ'),
    ganeshPujan,
    { name: 'शनि देव पूजन', do: 'शनि देव को थोड़ा सरसों का तेल अर्पित करें, फिर काले तिल, साबुत उड़द, नीले फूल और शमी के पत्ते चढ़ाएँ। परंपरा में शनि देव की आँखों में सीधे नहीं देखते, उनके चरणों की ओर देखकर पूजा करते हैं।', items: ['sarson_tel', 'kale_til', 'urad', 'neele_phool', 'shami_patte', 'akshat'], mantra: 'ॐ शं शनैश्चराय नमः', roman: 'Om Sham Shanaishcharaya Namah', repeat: true },
    { name: 'शनि मंत्र जाप', do: 'रुद्राक्ष माला से शनि के बीज मंत्र का 108 बार जाप करें।', items: ['rudraksha'], mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', roman: 'Om Praam Preem Praum Sah Shanaishcharaya Namah', repeat: true },
    { name: 'शनि स्तुति', do: 'हाथ जोड़कर पंडित जी के साथ शनि देव की स्तुति तीन बार बोलें।', items: [], mantra: 'नीलांजन समाभासं रविपुत्रं यमाग्रजम्।\nछायामार्तण्ड सम्भूतं तं नमामि शनैश्चरम्॥', roman: 'Nilanjana Samabhasam Raviputram Yamagrajam, Chhaya Martanda Sambhutam Tam Namami Shanaishcharam', repeat: true },
    { name: 'हनुमान पूजन और चालीसा', do: 'हनुमान जी को चमेली के तेल में मिला सिंदूर लगाएँ और लाल फूल चढ़ाएँ। फिर हनुमान चालीसा का पाठ करें। परंपरा में शनि की शांति के साथ हनुमान जी की पूजा भी की जाती है।', items: ['hanuman_chitra', 'sindoor', 'chameli_tel', 'laal_phool', 'hanuman_chalisa'], mantra: 'ॐ हं हनुमते नमः', roman: 'Om Ham Hanumate Namah', repeat: true },
    bhog(['til_laddu']),
    aarti('shani'),
    { name: 'छाया दान', do: 'लोहे या स्टील की कटोरी में सरसों का तेल भरें, उसमें अपना चेहरा देखें और एक सिक्का डालें। यह तेल शनि मंदिर में या किसी ज़रूरतमंद को दान कर दें।', items: ['loha_katori', 'sarson_tel', 'sikke'] },
    { name: 'दान और पीपल दीपक', do: 'श्रद्धा अनुसार उड़द, काले तिल, काला कंबल या कपड़ा और लोहे की चीज़ ज़रूरतमंद को दान करें। हो सके तो शाम को पीपल के पेड़ के नीचे सरसों के तेल का एक दीपक जलाएँ।', items: ['urad', 'kale_til', 'kala_kambal', 'lohe_ki_keel', 'dakshina', 'deepak', 'sarson_tel', 'rui_batti'] },
    pushpanjali,
    prasad(['til_laddu', 'phal']),
  ],
  kaalsarp: [
    tayari('safed_kapda', ['shivling', 'thali_badi']),
    pavitri, deep,
    sankalp('कालसर्प दोष की शांति और परिवार के कल्याण के लिए भगवान शिव, नाग देवता और राहु-केतु की पूजा कर रहा हूँ'),
    ganeshPujan, kalashSthapana,
    { name: 'शिव अभिषेक', do: 'शिवलिंग को थाली में रखकर अभिषेक पात्र से धीरे-धीरे क्रम से चढ़ाएँ: जल, गंगाजल, दूध, दही, घी, शहद और शक्कर। बीच-बीच में शुद्ध जल चढ़ाएँ और मंत्र बोलते रहें।', items: ['abhishek_patra', 'lota_jal', 'gangajal', 'doodh_abhishek', 'dahi', 'ghee', 'shahad', 'shakkar', 'thali_badi'], mantra: 'ॐ नमः शिवाय', roman: 'Om Namah Shivaya', repeat: true },
    { name: 'शिव श्रृंगार', do: 'शिवलिंग को पोंछकर चंदन और भस्म लगाएँ। अक्षत, बेलपत्र (चिकनी तरफ़ नीचे), धतूरा और माला चढ़ाएँ। शिव जी को हल्दी और सिंदूर नहीं चढ़ाते।', items: ['chandan', 'bhasma', 'akshat', 'bel_patra', 'dhatura', 'phool_mala'] },
    { name: 'नाग-नागिन पूजन', do: 'नाग-नागिन के जोड़े को एक कटोरी या थाली में शिवलिंग के पास रखें। कच्चे दूध से स्नान कराएँ, फिर शुद्ध जल से। चंदन, अक्षत और फूल चढ़ाएँ और मौली अर्पित करें।', items: ['naag_jodi', 'doodh', 'lota_jal', 'chandan', 'akshat', 'phool', 'moli'], mantra: 'ॐ नवकुलनागाय विद्महे विषदन्ताय धीमहि तन्नः सर्पः प्रचोदयात्', roman: 'Om Navakulanagaya Vidmahe Vishadantaya Dhimahi Tannah Sarpah Prachodayat' },
    { name: 'राहु-केतु पूजन', do: 'चौकी पर दो सुपारी मौली लपेटकर रखें, एक राहु के लिए और एक केतु के लिए। राहु को साबुत उड़द और नीले फूल, केतु को काले तिल और कुशा चढ़ाएँ। दोनों को रोली और अक्षत लगाएँ।', items: ['supari', 'moli', 'urad', 'neele_phool', 'kale_til', 'kusha', 'roli', 'akshat'] },
    { name: 'राहु-केतु मंत्र जाप', do: 'रुद्राक्ष माला से राहु और केतु के बीज मंत्र का 108-108 बार जाप करें (समय कम हो तो 11-11 बार)।', items: ['rudraksha'], mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः\nॐ स्रां स्रीं स्रौं सः केतवे नमः', roman: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah · Om Sraam Sreem Sraum Sah Ketave Namah', repeat: true },
    { name: 'हवन', do: 'हवन कुंड में आम की लकड़ी और कपूर से अग्नि जलाएँ। हवन सामग्री में घी, काले तिल और जौ मिलाकर आहुति दें। राहु की आहुति में दूर्वा और केतु की आहुति में कुशा डालें।', items: ['havan_kund', 'aam_lakdi', 'kapur', 'maachis', 'havan_samagri', 'ghee', 'kale_til', 'jau', 'sruva', 'durva', 'kusha'], mantra: 'ॐ राहवे स्वाहा। ॐ केतवे स्वाहा।', roman: 'Om Rahave Swaha. Om Ketave Swaha.', repeat: true },
    bhog(['mithai']),
    aarti('kaalsarp'),
    { name: 'नाग-नागिन विसर्जन', do: 'पूजा के बाद नाग-नागिन के जोड़े को बहते जल में प्रवाहित करें, या किसी शिव मंदिर में शिवलिंग के पास रख आएँ।', items: ['naag_jodi'] },
    { name: 'दान', do: 'श्रद्धा अनुसार साबुत उड़द, काले तिल, काला कंबल या कपड़ा और दक्षिणा किसी मंदिर या ज़रूरतमंद को दान करें।', items: ['urad', 'kale_til', 'kala_kambal', 'dakshina'] },
    pushpanjali,
    prasad(['mithai', 'phal']),
  ],
};

export type SamagriLine = { id: ItemId; name: string; qty: string; optional: boolean; stages: number[] };

// Every item used by any stage, in first-use order, with the stage numbers (1-based) it is used in.
export function samagriFor(puja: PujaIconId): SamagriLine[] {
  const map = new Map<ItemId, SamagriLine>();
  VIDHI[puja].forEach((st, i) => {
    st.items.forEach((id) => {
      const def: ItemDef = ITEMS[id];
      const line = map.get(id) ?? { id, name: def.name, qty: def.qty, optional: !!def.optional, stages: [] };
      if (!line.stages.includes(i + 1)) line.stages.push(i + 1);
      map.set(id, line);
    });
  });
  return [...map.values()];
}

export function fillStageText(text: string, name: string, gotra: string): string {
  // In the sankalp the user speaks of themself, so no honorific "जी".
  const self = name.replace(/\s*जी$/, '');
  return text.replaceAll('{name}', self).replaceAll('{gotra}', gotra);
}
