import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { airlineName } from '../data/airlines';
import { applyFilters, countFilters, monthName, NO_FILTERS, TYPES, type EventType, type Filters, type OpenDay } from '../lib/events';
import { useStore } from '../lib/store';
import { C, F, MAX } from '../lib/theme';
import { Button, Chip, Icon, T, u } from './ui';

type ListKey = 'types' | 'airlines' | 'months' | 'regions' | 'countries' | 'cities';
const FIELD: Record<ListKey, keyof OpenDay> = { types: 'type', airlines: 'airline', months: 'month', regions: 'region', countries: 'country', cities: 'city' };
const LABEL: Record<ListKey, (v: string) => string> = {
  types: (v) => TYPES[v as EventType].label, airlines: airlineName, months: monthName, regions: (v) => v, countries: (v) => v, cities: (v) => v,
};
const FEW = 12;

function Section({ k, title, draft, setDraft }: { k: ListKey; title: string; draft: Filters; setDraft: (f: Filters) => void }) {
  const { events, fresh } = useStore();
  const [all, setAll] = useState(false);
  // Counts follow the other filters, so a chip never leads to an empty list by surprise.
  const options = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of applyFilters(events, { ...draft, [k]: [] }, airlineName, fresh)) n.set(e[FIELD[k]] as string, (n.get(e[FIELD[k]] as string) ?? 0) + 1);
    for (const v of draft[k]) if (!n.has(v)) n.set(v, 0);
    return [...n].sort((a, b) => (k === 'months' ? a[0].localeCompare(b[0]) : LABEL[k](a[0]).localeCompare(LABEL[k](b[0]))));
  }, [events, draft, k, fresh]);
  // Closed, a long list shows the choices with the most open days.
  const top = new Set([...options].sort((a, b) => b[1] - a[1]).slice(0, FEW).map(([v]) => v));
  const shown = all ? options : options.filter(([v]) => top.has(v) || draft[k].includes(v));
  const flip = (v: string) => {
    const next = { ...draft, [k]: draft[k].includes(v) ? draft[k].filter((x) => x !== v) : [...draft[k], v] };
    // A country or city picked earlier makes no sense once the wider choice above it changes.
    if (k === 'regions') { next.countries = []; next.cities = []; }
    if (k === 'countries') next.cities = [];
    setDraft(next);
  };
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      <View style={u.wrap}>
        {shown.map(([v, n]) => <Chip key={v} label={LABEL[k](v)} count={n} on={draft[k].includes(v)} onPress={() => flip(v)} />)}
        {shown.length < options.length && (
          <Pressable accessibilityRole="button" onPress={() => setAll(true)} style={s.more}><Text style={s.moreText}>Show all {options.length}</Text></Pressable>
        )}
      </View>
    </View>
  );
}

export function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal visible={open} animationType="slide" onRequestClose={onClose}>
      {open && <Body onClose={onClose} />}
    </Modal>
  );
}
function Body({ onClose }: { onClose: () => void }) {
  const { events, filters, setFilters, fresh } = useStore();
  const [draft, setDraft] = useState(filters);
  const { top, bottom } = useSafeAreaInsets();
  const n = applyFilters(events, draft, airlineName, fresh).length;
  const p = { draft, setDraft };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.head, { paddingTop: top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} style={s.close}><Icon name="close" size={24} /></Pressable>
        <Text style={s.headText}>Filters</Text>
        <Pressable accessibilityRole="button" onPress={() => setDraft({ ...NO_FILTERS, q: draft.q })} disabled={!countFilters(draft)} style={s.clear}>
          <Text style={[s.moreText, !countFilters(draft) && { color: C.muted, textDecorationLine: 'none' }]}>Clear</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={u.page}>
        <Section k="types" title="How you attend" {...p} />
        <Section k="airlines" title="Airline" {...p} />
        <Section k="months" title="Month" {...p} />
        <Section k="regions" title="Region" {...p} />
        <Section k="countries" title="Country" {...p} />
        <Section k="cities" title="City" {...p} />
        <View style={s.section}>
          <Text style={s.title}>Availability</Text>
          <View style={u.wrap}><Chip label="Hide full days" on={draft.hideFull} onPress={() => setDraft({ ...draft, hideFull: !draft.hideFull })} /></View>
        </View>
      </ScrollView>
      <View style={[s.foot, { paddingBottom: bottom + 12 }]}>
        <View style={{ width: '100%', maxWidth: MAX, alignSelf: 'center' }}>
          {n ? <Button label={`Show ${n} ${n === 1 ? 'day' : 'days'}`} onPress={() => { setFilters(draft); onClose(); }} />
            : <T style={{ textAlign: 'center', paddingVertical: 12 }}>No days match. Remove a filter.</T>}
        </View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.card, borderBottomWidth: 1, borderColor: C.line, paddingHorizontal: 8, paddingBottom: 8 },
  close: { width: 64, height: 44, justifyContent: 'center', paddingLeft: 8 }, clear: { width: 64, height: 44, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 8 },
  headText: { fontFamily: F.s, fontSize: 17, color: C.navy },
  section: { marginBottom: 24 }, title: { fontFamily: F.s, fontSize: 16, color: C.navy, marginBottom: 10 },
  more: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 }, moreText: { fontFamily: F.m, fontSize: 14, color: C.blue, textDecorationLine: 'underline' },
  foot: { backgroundColor: C.card, borderTopWidth: 1, borderColor: C.line, padding: 12 },
});
