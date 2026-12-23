import type { PujaIconId } from './components/PujaIcon';

// Big festivals for the "आने वाले त्योहार" row on Home, Dec 2026 to Feb 2028.
// Worked out once from the app's own panchang rules (todaySpecial FESTIVALS, sunrise/pradosh/night tithi, Delhi).
// SAMPLE dates: the religious team must check them against a trusted panchang before launch, and the list
// needs a new year added each year (or be worked out on the server).
// info: the puja info page to open; puja: a full puja in the app; else the card asks Pandit ji.
export type Festival = { date: string; title: string; info?: string; puja?: PujaIconId };

export const FESTIVAL_DATES: Festival[] = [
  {date: '2027-01-15',title: 'मकर संक्रांति',info: 'मकर संक्रांति पूजा'},
  {date: '2027-02-11',title: 'वसंत पंचमी',info: 'बसंत पंचमी पूजा',puja: 'saraswati'},
  {date: '2027-03-06',title: 'महाशिवरात्रि',info: 'महाशिवरात्रि पूजा',puja: 'rudrabhishek'},
  {date: '2027-03-21',title: 'होलिका दहन',info: 'होलिका दहन पूजा'},
  {date: '2027-03-22',title: 'होली'},
  {date: '2027-04-07',title: 'चैत्र नवरात्रि आरंभ · नव संवत्सर',info: 'नवरात्रि पूजा'},
  {date: '2027-04-15',title: 'राम नवमी',info: 'राम नवमी पूजा',puja: 'sundarkand'},
  {date: '2027-04-20',title: 'हनुमान जयंती',info: 'हनुमान जयंती पूजा',puja: 'sundarkand'},
  {date: '2027-05-09',title: 'अक्षय तृतीया',info: 'अक्षय तृतीया पूजा',puja: 'lakshmi'},
  {date: '2027-07-18',title: 'गुरु पूर्णिमा',info: 'गुरु पूर्णिमा पूजा',puja: 'satyanarayan'},
  {date: '2027-08-06',title: 'नाग पंचमी',info: 'नाग पंचमी पूजा',puja: 'rudrabhishek'},
  {date: '2027-08-17',title: 'रक्षा बंधन · श्रावण पूर्णिमा',info: 'रक्षा बंधन पूजा',puja: 'satyanarayan'},
  {date: '2027-08-24',title: 'श्री कृष्ण जन्माष्टमी',info: 'जन्माष्टमी पूजा'},
  {date: '2027-09-04',title: 'गणेश चतुर्थी',info: 'गणेश चतुर्थी पूजा',puja: 'ganesh'},
  {date: '2027-09-14',title: 'अनंत चतुर्दशी',puja: 'satyanarayan'},
  {date: '2027-09-16',title: 'पितृ पक्ष आरंभ',info: 'श्राद्ध'},
  {date: '2027-09-30',title: 'सर्वपितृ अमावस्या',info: 'श्राद्ध'},
  {date: '2027-10-07',title: 'दुर्गा अष्टमी',puja: 'havan'},
  {date: '2027-10-09',title: 'विजयादशमी · दशहरा'},
  {date: '2027-10-14',title: 'शरद पूर्णिमा',puja: 'lakshmi'},
  {date: '2027-10-18',title: 'करवा चौथ',info: 'करवा चौथ पूजा'},
  {date: '2027-10-27',title: 'धनतेरस',info: 'धनतेरस पूजा',puja: 'lakshmi'},
  {date: '2027-10-28',title: 'नरक चतुर्दशी · छोटी दीपावली'},
  {date: '2027-10-29',title: 'दीपावली · लक्ष्मी पूजन',puja: 'lakshmi'},
  {date: '2027-10-30',title: 'गोवर्धन पूजा · अन्नकूट',info: 'गोवर्धन पूजा'},
  {date: '2027-10-31',title: 'भाई दूज',info: 'भाई दूज पूजा'},
  {date: '2027-11-04',title: 'छठ पूजा',info: 'छठ पूजा'},
  {date: '2027-11-14',title: 'कार्तिक पूर्णिमा · देव दीपावली',puja: 'satyanarayan'},
  {date: '2027-12-09',title: 'गीता जयंती',info: 'श्रीमद्भगवद्गीता पाठ',puja: 'satyanarayan'},
  {date: '2027-12-13',title: 'दत्तात्रेय जयंती · मार्गशीर्ष पूर्णिमा',puja: 'satyanarayan'},
  {date: '2028-01-15',title: 'मकर संक्रांति',info: 'मकर संक्रांति पूजा'},
  {date: '2028-02-01',title: 'वसंत पंचमी',info: 'बसंत पंचमी पूजा',puja: 'saraswati'},
];

// The next n festivals from today (today counts), with how many days away.
export function upcomingFestivals(n = 6, now: Date = new Date()): (Festival & { days: number })[] {
  const ist = new Date(now.getTime() + 330 * 60000);
  const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  return FESTIVAL_DATES.map((f) => ({ ...f, days: Math.round((Date.parse(f.date) - today) / 86400000) }))
    .filter((f) => f.days >= 0)
    .slice(0, n);
}
