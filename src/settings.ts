import { Storage } from 'expo-sqlite/kv-store';
import { CITIES, DEFAULT_PLACE, setCurrentPlace, type Place } from './panchang';

// Profile settings, saved on the phone.
// voice: Pandit ji speaks on his own (greeting, puja intro). Play buttons work either way.
// remind: a notification the evening before each vrat and festival.
export type Settings = { voice: boolean; remind: boolean; city: string };

const KEY = 'settings.v1';
export const SETTINGS_START: Settings = { voice: true, remind: true, city: DEFAULT_PLACE.name };

export const placeOf = (city: string): Place => CITIES.find((c) => c.name === city) ?? DEFAULT_PLACE;

export function loadSettings(): Settings {
  let s = SETTINGS_START;
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw) s = { ...SETTINGS_START, ...JSON.parse(raw) };
  } catch {
    // a broken saved value: use the defaults
  }
  setCurrentPlace(placeOf(s.city)); // before the first screen draws the panchang
  return s;
}

export function saveSettings(s: Settings) {
  setCurrentPlace(placeOf(s.city));
  Storage.setItem(KEY, JSON.stringify(s)).catch(() => {});
}
