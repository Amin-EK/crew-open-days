import { C } from './theme';

export type EventType = 'walk-in' | 'invite' | 'register';
export type OpenDay = {
  id: string; airline: string; city: string; country: string; region: string; type: EventType;
  /** null when the airline has published only the month */
  date: string | null; month: string; time: string | null; venue: string | null; map: string | null;
  full: boolean; apply: string;
};
export type Feed = {
  version: number; updated: string;
  sources: Record<string, { ok: boolean; checked?: string; count: number }>;
  events: OpenDay[];
};
export const isFeed = (x: unknown): x is Feed => {
  const f = x as Feed;
  return !!f && f.version === 1 && typeof f.updated === 'string' && Array.isArray(f.events) && f.events.length > 0
    && f.events.every((e) => e.id && e.airline && e.city && e.month && /^https:\/\//.test(e.apply));
};

export const TYPES: Record<EventType, { label: string; short: string; how: string; fg: string; bg: string }> = {
  'walk-in': { label: 'Walk in', short: 'Walk in', fg: C.green, bg: C.greenBg, how: 'No invitation needed. Go to the venue at the start time, dressed for an interview and with your documents.' },
  invite: { label: 'Invitation only', short: 'Invite only', fg: C.goldText, bg: C.cream, how: 'You cannot walk in. Apply online first. The airline invites the people it selects.' },
  register: { label: 'Register first', short: 'Register', fg: C.blue, bg: C.blueBg, how: 'Register on the airline page before the day. Your place counts only once the airline confirms it.' },
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Noon local time, so a time zone never moves the day. */
export const toDate = (iso: string, hour = 12) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, hour);
};
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const monthName = (month: string) => `${MONTHS[+month.slice(5, 7) - 1]} ${month.slice(0, 4)}`;
export const longDate = (iso: string) => { const d = toDate(iso); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const shortDate = (iso: string) => { const d = toDate(iso); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
export const whenText = (e: OpenDay) => (e.date ? `${longDate(e.date)} ${e.date.slice(0, 4)}` : `${monthName(e.month)}, day not announced`);
export const daysLeft = (e: OpenDay) => (e.date ? Math.round((toDate(e.date).getTime() - toDate(todayIso()).getTime()) / 864e5) : null);
export const daysText = (n: number) => (n < 0 ? 'Past' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`);
export const isUpcoming = (e: OpenDay) => (e.date ? e.date >= todayIso() : e.month >= todayIso().slice(0, 7));

export type Filters = { q: string; types: string[]; airlines: string[]; months: string[]; regions: string[]; countries: string[]; cities: string[]; hideFull: boolean; onlyNew: boolean };
export const NO_FILTERS: Filters = { q: '', types: [], airlines: [], months: [], regions: [], countries: [], cities: [], hideFull: false, onlyNew: false };
export const countFilters = (f: Filters) =>
  f.types.length + f.airlines.length + f.months.length + f.regions.length + f.countries.length + f.cities.length + (f.hideFull ? 1 : 0);

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const applyFilters = (events: OpenDay[], f: Filters, airlineName: (id: string) => string, fresh: Set<string>) => {
  const words = plain(f.q).split(/\s+/).filter(Boolean);
  const has = (list: string[], v: string) => !list.length || list.includes(v);
  return events.filter((e) => {
    if (!has(f.types, e.type) || !has(f.airlines, e.airline) || !has(f.months, e.month) || !has(f.regions, e.region)
      || !has(f.countries, e.country) || !has(f.cities, e.city) || (f.hideFull && e.full) || (f.onlyNew && !fresh.has(e.id))) return false;
    const hay = plain(`${e.city} ${e.country} ${e.region} ${airlineName(e.airline)} ${e.venue ?? ''}`);
    return words.every((w) => hay.includes(w));
  });
};
export const daysOld = (stamp: string) => Math.floor((Date.now() - Date.parse(stamp)) / 864e5);
