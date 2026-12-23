// Counting spoken mantras from speech-to-text.
// The phone writes what it hears, in Devanagari or in English letters. We count how many times
// the mantra's "key" (usually its last word, said once per chant) appears in that text.
// Matras like ः ं ँ ् ़ and spaces are removed first, because the recognizer writes them differently.

export type MantraKey = { keys: string[]; per?: number }; // per: how many keys make one chant

export const MANTRA_KEYS: Record<string, MantraKey> = {
  shiv: { keys: ['शिवाय', 'शिवा', 'shivay', 'shiva'] },
  ganesh: { keys: ['गणपतये', 'गणपति', 'ganpataye', 'ganapataye', 'ganpati', 'ganapati'] },
  gayatri: { keys: ['प्रचोदयात', 'प्रचोदया', 'prachodayat', 'prachodaya'] },
  hanuman: { keys: ['हनुमते', 'हनुमत', 'hanumate', 'hanumat'] },
  vishnu: { keys: ['वासुदेवाय', 'वासुदेव', 'vasudevay', 'vasudeva', 'vasudev'] },
  ram: { keys: ['जयजयराम', 'जैजैराम', 'jayjayram', 'jaijairam'] },
  krishna: { keys: ['हरेहरे', 'harehare'], per: 2 },
  lakshmi: { keys: ['महालक्ष्म्यै', 'महालक्ष्मी', 'लक्ष्म्यै', 'mahalakshmyai', 'mahalakshmi', 'mahalaxmi'] },
};

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ःंँ़्।॥]/g, '') // ः ं ँ ् ़ । ॥
    .replace(/[^a-zऀ-ॿ]/g, ''); // drop spaces, digits, punctuation
}

// How many full chants of this mantra are in the text.
export function countChants(text: string, mantraId: string): number {
  const m = MANTRA_KEYS[mantraId];
  if (!m) return 0;
  let t = normalize(text);
  let hits = 0;
  // longest keys first, and remove what matched so 'शिवाय' is not counted again as 'शिवा'
  const keys = m.keys.map(normalize).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (!k) continue;
    const parts = t.split(k);
    hits += parts.length - 1;
    t = parts.join('|');
  }
  return Math.floor(hits / (m.per ?? 1));
}
