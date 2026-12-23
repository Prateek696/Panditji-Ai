import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';
import { panchangFor } from './panchang';
import { specialsFor } from './todaySpecial';

// Vrat and festival reminders: a phone notification at 7 PM (India time) the evening before.
// The days come from the same panchang as the Today page, for the user's city.
// They are scheduled for the next DAYS days and scheduled again each time the app opens.

export type VratDay = { day: Date; titles: string[]; remindAt: Date };

const DAYS = 45;
const CHANNEL = 'vrat';

// India date of `d` at 00:00 UTC, then back one day and on to 19:00 IST (13:30 UTC).
const eveningBefore = (d: Date) => {
  const ist = new Date(d.getTime() + 330 * 60000);
  const midnightUtc = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  return new Date(midnightUtc - 86400000 + 13.5 * 3600000);
};

function vratOn(day: Date): string[] {
  return specialsFor(panchangFor(day))
    .filter((s) => s.kind === 'festival' || s.kind === 'vrat' || (s.kind === 'tithi' && /पूर्णिमा|अमावस्या/.test(s.title)))
    .map((s) => s.title);
}

// Vrat and festival days ahead whose reminder time has not passed yet.
export function upcomingVratDays(from: Date = new Date(), days = DAYS, max = Infinity): VratDay[] {
  const out: VratDay[] = [];
  for (let d = 0; d <= days && out.length < max; d++) {
    const day = new Date(from.getTime() + d * 86400000);
    const remindAt = eveningBefore(day);
    if (remindAt.getTime() <= from.getTime()) continue;
    const titles = vratOn(day);
    if (titles.length) out.push({ day, titles, remindAt });
  }
  return out;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

// ask: not allowed yet, but the phone can still ask. denied: the user said no; only phone settings can change it.
export type RemindResult = 'off' | 'ask' | 'denied' | 'on';

// Clear old reminders and, if on, schedule the coming ones. `ask`: show the permission prompt if needed.
// Calls run one after another, so a quick off/on never leaves reminders twice.
let queue: Promise<unknown> = Promise.resolve();
export function syncReminders(on: boolean, ask: boolean): Promise<RemindResult> {
  const run = queue.then(() => sync(on, ask));
  queue = run.catch(() => {});
  return run;
}

async function sync(on: boolean, ask: boolean): Promise<RemindResult> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!on) return 'off';
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted && ask && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return perm.canAskAgain ? 'ask' : 'denied';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'व्रत और त्योहार', importance: AndroidImportance.DEFAULT });
  }
  for (const v of upcomingVratDays()) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `कल ${v.titles[0]}`,
        body: v.titles.length > 1 ? `साथ में: ${v.titles.slice(1).join(', ')}। ऐप में तिथि और पूजा देखें।` : 'ऐप में तिथि, व्रत और पूजा की जानकारी देखें।',
      },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: v.remindAt, channelId: CHANNEL },
    });
  }
  return 'on';
}
