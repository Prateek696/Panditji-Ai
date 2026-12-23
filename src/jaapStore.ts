import { Storage } from 'expo-sqlite/kv-store';

// The jaap count, saved on the phone so it stays when the app is closed.
// today: chants on `day` (India date). streak: days in a row with at least one chant, ending on lastDay.
// total: all chants ever. best: the longest streak so far.

export type JaapState = { mantra: string; count: number; malas: number; today: number; day: string; streak: number; lastDay: string; total: number; best: number };

const KEY = 'jaap.v1';
export const MILESTONES = [3, 7, 11, 21, 51, 108];

// India date as YYYY-MM-DD
export const indiaDay = (d: Date = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
const dayBefore = (day: string) => new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);

export const JAAP_START: JaapState = { mantra: 'shiv', count: 0, malas: 0, today: 0, day: '', streak: 0, lastDay: '', total: 0, best: 0 };

// On a new day, today's count starts again from 0; the streak is kept.
export function freshDay(s: JaapState, today = indiaDay()): JaapState {
  return s.day === today ? s : { ...s, today: 0, day: today };
}

// The streak to show: it breaks if neither today nor yesterday had a chant.
export function liveStreak(s: JaapState, today = indiaDay()): number {
  return s.lastDay === today || s.lastDay === dayBefore(today) ? s.streak : 0;
}

// Add n chants, rolling over into a new mala at `beads`, and move the streak on.
export function addChants(s0: JaapState, n: number, beads = 108, today = indiaDay()): JaapState {
  const s = freshDay(s0, today);
  let count = s.count + n;
  let malas = s.malas;
  while (count >= beads) { count -= beads; malas += 1; }
  let streak = s.streak;
  if (s.lastDay !== today) streak = s.lastDay === dayBefore(today) ? s.streak + 1 : 1;
  return { ...s, count, malas, today: s.today + n, streak, lastDay: today, total: s.total + n, best: Math.max(s.best, streak) };
}

export function loadJaap(): JaapState {
  try {
    const raw = Storage.getItemSync(KEY);
    if (raw) {
      const s: JaapState = { ...JAAP_START, ...JSON.parse(raw) };
      // saved before total and best existed: start them from what is known
      if (!s.total) s.total = s.malas * 108 + s.count;
      s.best = Math.max(s.best, s.streak);
      return freshDay(s);
    }
  } catch {
    // a broken saved value: start fresh
  }
  return freshDay(JAAP_START);
}

export function saveJaap(s: JaapState) {
  Storage.setItem(KEY, JSON.stringify(s)).catch(() => {});
}
