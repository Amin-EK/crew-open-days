import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { airlineName } from '../data/airlines';
import { toDate, type OpenDay } from './events';

export const REMINDERS_SUPPORTED = true;
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

/** Reminders live on the phone: 7 days before and the day before, at 10:00. */
export async function setReminders(e: OpenDay): Promise<string[] | 'denied' | 'late'> {
  if (!e.date) return 'late';
  const at = [7, 1].map((n) => { const d = toDate(e.date!, 10); d.setDate(d.getDate() - n); return { n, d }; }).filter((x) => x.d.getTime() > Date.now());
  if (!at.length) return 'late';
  // eslint-disable-next-line import/namespace -- exported by the library; the rule cannot see its compiled enum
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('open-days', { name: 'Open day reminders', importance: Notifications.AndroidImportance.DEFAULT });
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return 'denied';
  return Promise.all(at.map(({ n, d }) => Notifications.scheduleNotificationAsync({
    content: {
      title: n === 1 ? `Tomorrow: ${airlineName(e.airline)} in ${e.city}` : `One week left: ${airlineName(e.airline)} in ${e.city}`,
      body: n === 1 ? 'Check the date and venue on the airline page, and pack your documents.' : 'Time to finish your CV and practise your answers.',
      data: { id: e.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d, channelId: 'open-days' },
  })));
}
export const cancelReminders = async (ids: string[]) => { await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {}))); };
