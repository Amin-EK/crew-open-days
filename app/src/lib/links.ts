import { Linking, Platform, Share } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { SITE } from '../config';
import { airlineName } from '../data/airlines';
import { TYPES, whenText, type OpenDay } from './events';

export const openPage = async (url: string) => {
  if (Platform.OS === 'web') { window.open(url, '_blank', 'noopener'); return; }
  try { await WebBrowser.openBrowserAsync(url); } catch { await Linking.openURL(url); }
};
export const openMap = (e: OpenDay) => {
  const url = e.map ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue}, ${e.city}`)}`;
  if (Platform.OS === 'web') window.open(url, '_blank', 'noopener'); else Linking.openURL(url);
};
/** An all-day entry: the start time is local to the venue, so it goes in the title. */
export const openCalendar = (e: OpenDay) => {
  const start = e.date!.replace(/-/g, '');
  const next = new Date(Date.UTC(+e.date!.slice(0, 4), +e.date!.slice(5, 7) - 1, +e.date!.slice(8) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
  const p = new URLSearchParams({
    action: 'TEMPLATE', text: `${airlineName(e.airline)} cabin crew day, ${e.city}${e.time ? `, ${e.time} local time` : ''}`,
    dates: `${start}/${next}`, location: e.venue ?? `${e.city}, ${e.country}`, details: `${TYPES[e.type].label}. Check the official page before you go: ${e.apply}`,
  });
  const url = `https://calendar.google.com/calendar/render?${p}`;
  if (Platform.OS === 'web') window.open(url, '_blank', 'noopener'); else Linking.openURL(url);
};
export const shareEvent = async (e: OpenDay): Promise<'shared' | 'copied' | 'failed'> => {
  const message = `${airlineName(e.airline)} cabin crew day in ${e.city}, ${e.country}\n${whenText(e)}${e.time ? `, ${e.time} local time` : ''}\n${TYPES[e.type].label}\n${SITE}/event/${e.id}`;
  if (Platform.OS === 'web' && !navigator.share) {
    try { await navigator.clipboard.writeText(message); return 'copied'; } catch { return 'failed'; }
  }
  try { await Share.share({ message }); return 'shared'; } catch { return 'shared'; }
};
