import type { PujaIconId } from './components/PujaIcon';
import { PUJA_NAMES } from './data';
import { PUJA_INFO } from './pujaInfo';
import { samagriFor, VIDHI } from './pujaVidhi';

// The app's own text about the puja a chat question is about, sent with the question so
// AI Pandit ji answers from what the app shows (info page, vidhi, samagri), not from memory alone.

const MAX_PUJAS = 2;
const MAX_CHARS = 7000;

// Roman and English names for the guided pujas, so "satyanarayan katha" or "griha pravesh" also match.
const ROMAN: Partial<Record<PujaIconId, string[]>> = {
  satyanarayan: ['satyanarayan', 'satya narayan'],
  ganesh: ['ganesh', 'ganpati', 'ganapati'],
  lakshmi: ['lakshmi', 'laxmi'],
  rudrabhishek: ['rudrabhishek', 'rudra abhishek'],
  griha_pravesh: ['griha pravesh', 'grih pravesh', 'house warming', 'housewarming'],
  havan: ['havan', 'hawan', 'homa'],
  diya: ['diwali puja', 'deepawali', 'diwali'],
  namkaran: ['namkaran', 'naming ceremony'],
  saraswati: ['saraswati'],
  sundarkand: ['sundarkand', 'sunderkand', 'sundar kand'],
  navgrah: ['navgrah', 'navagraha', 'nav grah', 'navgraha shanti'],
  shani: ['shani', 'shani dev', 'shanidev', 'saturn'],
  kaalsarp: ['kaal sarp', 'kalsarp', 'kaalsarp', 'kal sarp'],
};

// Drop the common last word, so "सत्यनारायण पूजा" also matches "सत्यनारायण कथा".
const core = (name: string) => name.replace(/\s*(पूजा|पूजन|व्रत|पाठ|संस्कार|पर्व)$/u, '').trim();
const lower = (s: string) => s.toLowerCase();

type Hit = { key: string; text: () => string };

function guidedText(id: PujaIconId): string {
  const stages = VIDHI[id].map((s, i) => `${i + 1}. ${s.name}: ${s.do.replaceAll('{name}', 'यजमान').replaceAll('{gotra}', 'अपना गोत्र')}${s.mantra ? ` | मंत्र: ${s.mantra.split('\n')[0]}` : ''}`);
  const items = samagriFor(id).map((x) => `${x.name} (${x.qty})${x.optional ? ' [वैकल्पिक]' : ''} - चरण ${x.stages.join(', ')}`);
  return `${PUJA_NAMES[id]} - ऐप में पूरी विधि\nचरण:\n${stages.join('\n')}\nसामग्री:\n${items.join('\n')}`;
}

function infoText(key: string): string {
  const p = PUJA_INFO[key];
  const facts = p.facts?.map((f) => `${f.label}: ${f.value}`).join('; ');
  return [
    `${p.name} - ${p.tagline}`,
    p.what,
    facts && `मुख्य बातें: ${facts}`,
    `कब करें: ${p.when.join('; ')}`,
    `संक्षेप में विधि: ${p.steps.join(' → ')}`,
    `मंत्र: ${p.mantra.text.replace(/\n/g, ' ')} (${p.mantra.note})`,
    `जानकारी: ${p.tip}`,
  ].filter(Boolean).join('\n');
}

const HITS: { names: string[]; hit: Hit }[] = [
  ...(Object.keys(PUJA_NAMES) as PujaIconId[]).map((id) => ({
    names: [core(PUJA_NAMES[id]), ...(ROMAN[id] ?? [])],
    hit: { key: `guided:${id}`, text: () => guidedText(id) },
  })),
  ...Object.keys(PUJA_INFO).map((k) => ({ names: [core(k)], hit: { key: `info:${k}`, text: () => infoText(k) } })),
];
// Longer names first, so "महालक्ष्मी" wins over "लक्ष्मी".
for (const h of HITS) h.names.sort((a, b) => b.length - a.length);
HITS.sort((a, b) => b.names[0].length - a.names[0].length);

// The app text for pujas named in the user's messages, newest message first.
export function appInfoFor(userTexts: string[]): string {
  const found: Hit[] = [];
  for (const t of [...userTexts].reverse().slice(0, 4)) {
    const q = lower(t);
    for (const { names, hit } of HITS) {
      if (found.length >= MAX_PUJAS) break;
      if (found.some((f) => f.key === hit.key)) continue;
      if (names.some((n) => n.length >= 2 && q.includes(lower(n)))) found.push(hit);
    }
    if (found.length >= MAX_PUJAS) break;
  }
  return found.map((h) => h.text()).join('\n\n').slice(0, MAX_CHARS);
}
