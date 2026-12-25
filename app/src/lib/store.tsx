import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DATA_URL } from '../config';
import bundled from '../data/open-days.json';
import { isFeed, isUpcoming, NO_FILTERS, type Feed, type Filters, type OpenDay } from './events';
import { cancelReminders, setReminders } from './reminders';

export const STAGES = ['Planning', 'Applied', 'Invited', 'Attended', 'Waiting', 'Offer', 'Not this time'] as const;
export type Stage = (typeof STAGES)[number];
export type Saved = { event: OpenDay; stage: Stage; note: string; reminders: string[] };

type Store = {
  ready: boolean; events: OpenDay[]; updated: string; refreshing: boolean; refreshFailed: boolean; refresh: () => Promise<void>;
  fresh: Set<string>; filters: Filters; setFilters: (f: Filters) => void;
  saved: Record<string, Saved>; toggleSave: (e: OpenDay) => void; patchSaved: (id: string, p: Partial<Saved>) => void;
  toggleReminder: (id: string) => Promise<'on' | 'off' | 'denied' | 'late'>;
  done: string[]; toggleDone: (id: string) => void; clearDone: () => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = use(Ctx);
  if (!s) throw new Error('StoreProvider is missing');
  return s;
};

const read = async <T,>(key: string, fallback: T): Promise<T> => {
  try { const v = await AsyncStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
const write = (key: string, v: unknown) => { AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {}); };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [feed, setFeed] = useState<Feed>(bundled as Feed);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setFailed] = useState(false);
  const [seen, setSeen] = useState<string[] | null>(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [saved, setSaved] = useState<Record<string, Saved>>({});
  const [done, setDone] = useState<string[]>([]);
  const savedRef = useRef(saved);

  const putSaved = useCallback((next: Record<string, Saved>) => { savedRef.current = next; setSaved(next); write('saved', next); }, []);

  const refresh = useCallback(async () => {
    if (!DATA_URL) return;
    setRefreshing(true);
    try {
      const r = await fetch(DATA_URL, { cache: 'no-store' });
      const next: unknown = await r.json();
      if (!r.ok || !isFeed(next)) throw new Error('bad feed');
      setFeed(next); write('feed', next); setFailed(false);
    } catch { setFailed(true); } finally { setRefreshing(false); }
  }, []);

  useEffect(() => {
    (async () => {
      const [cached, s, d, before] = await Promise.all([
        read<unknown>('feed', null), read<Record<string, Saved>>('saved', {}), read<string[]>('done', []), read<string[] | null>('seen', null),
      ]);
      // An app update can carry a newer list than the one saved on the phone.
      if (isFeed(cached) && cached.updated > (bundled as Feed).updated) setFeed(cached);
      savedRef.current = s; setSaved(s); setDone(d); setSeen(before); setReady(true);
      refresh();
    })();
  }, [refresh]);

  const events = useMemo(() => feed.events.filter(isUpcoming), [feed]);
  // Remember what was on the list, so the next visit can point out what is new.
  useEffect(() => { if (ready) write('seen', events.map((e) => e.id)); }, [ready, events]);
  const fresh = useMemo(() => new Set(seen ? events.filter((e) => !seen.includes(e.id)).map((e) => e.id) : []), [seen, events]);

  const toggleSave = useCallback((event: OpenDay) => {
    const { [event.id]: old, ...rest } = savedRef.current;
    if (old) { cancelReminders(old.reminders); putSaved(rest); }
    else putSaved({ ...rest, [event.id]: { event, stage: 'Planning', note: '', reminders: [] } });
  }, [putSaved]);
  const patchSaved = useCallback((id: string, p: Partial<Saved>) => {
    const cur = savedRef.current[id];
    if (cur) putSaved({ ...savedRef.current, [id]: { ...cur, ...p } });
  }, [putSaved]);
  const toggleReminder = useCallback(async (id: string) => {
    const cur = savedRef.current[id];
    if (cur.reminders.length) { await cancelReminders(cur.reminders); patchSaved(id, { reminders: [] }); return 'off' as const; }
    const r = await setReminders(cur.event);
    if (typeof r === 'string') return r;
    patchSaved(id, { reminders: r });
    return 'on' as const;
  }, [patchSaved]);
  const toggleDone = useCallback((id: string) => setDone((d) => { const n = d.includes(id) ? d.filter((x) => x !== id) : [...d, id]; write('done', n); return n; }), []);
  const clearDone = useCallback(() => { setDone([]); write('done', []); }, []);

  const value = { ready, events, updated: feed.updated, refreshing, refreshFailed, refresh, fresh, filters, setFilters, saved, toggleSave, patchSaved, toggleReminder, done, toggleDone, clearDone };
  return <Ctx value={value}>{children}</Ctx>;
}
