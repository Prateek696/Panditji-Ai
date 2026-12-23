import { createContext, useContext } from 'react';
import i18n from 'i18next';
import { Storage } from 'expo-sqlite/kv-store';
import { initReactI18next, useTranslation } from 'react-i18next';
import { EN } from './en';
import { BN } from './bn';
import { GU } from './gu';
import { KN } from './kn';
import { MR } from './mr';
import { TA } from './ta';
import { TE } from './te';

// Multi-language support with i18next.
//
// The app's screen text is written in Hindi, and each Hindi string is also its key in
// every language file (./en, ./mr, ./ta ...). So Hindi needs no file: a missing key
// returns the key itself. Other languages fall back to English for a string they
// don't have yet (easier to read than Hindi for a Tamil or Bengali user).
// Placeholders are written {n}. Translations other than English are drafts: a native
// speaker should check each one.
//
// Not translated here (stage 3, needs the religious team): puja vidhi steps, samagri
// item names, puja info pages, Pandit ji's intro lines, mantras and aartis.

export type Vars = Record<string, string | number>;

const tr = (d: Record<string, string>) => ({ translation: d });

// Start in the language the user chose last time (App saves it under this key).
function savedLang(): string {
  try { return Storage.getItemSync('app-lang') ?? 'hi'; } catch { return 'hi'; }
}

i18n.use(initReactI18next).init({
  resources: { hi: tr({}), en: tr(EN), mr: tr(MR), ta: tr(TA), te: tr(TE), kn: tr(KN), bn: tr(BN), gu: tr(GU) },
  lng: savedLang(),
  fallbackLng: { hi: [], default: ['en'] },
  keySeparator: false, // keys are whole Hindi sentences, which may contain . and :
  nsSeparator: false,
  returnEmptyString: false,
  interpolation: { prefix: '{', suffix: '}', escapeValue: false },
  react: { useSuspense: false },
});

export { i18n };

/** Kept for screens that read the language code; App also provides it. */
export const LangContext = createContext('hi');

/** Switch the whole app; App calls this when the user picks a language. */
export function setAppLanguage(lang: string) {
  if (i18n.language !== lang) i18n.changeLanguage(lang);
}

export function translate(lang: string, hi: string, vars?: Vars): string {
  return i18n.t(hi, { lng: lang, ...vars });
}

/** `const t = useT();` then `t('पूजा शुरू करें')` or `t('{n} पूजाएँ', { n: 5 })`. */
export function useT() {
  const { t } = useTranslation();
  return (hi: string, vars?: Vars) => t(hi, { ...vars }) as string;
}

export function useLang() {
  return useContext(LangContext);
}
