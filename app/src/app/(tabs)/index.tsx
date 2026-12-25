import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { EventRow } from '../../components/EventRow';
import { FilterSheet } from '../../components/FilterSheet';
import { Button, Chip, Icon, T, TopBar, u } from '../../components/ui';
import { DATA_URL } from '../../config';
import { airlineName } from '../../data/airlines';
import { applyFilters, countFilters, daysLeft, daysOld, daysText, longDate, monthName, NO_FILTERS, shortDate, type EventType, type OpenDay } from '../../lib/events';
import { useStore } from '../../lib/store';
import { C, F, MAX } from '../../lib/theme';
import { pageMeta } from '../../lib/meta';

export const generateMetadata = pageMeta('/', 'Cabin crew open days 2027: dates, cities and airlines', 'Find cabin crew open days by airline, country and city. Emirates, Etihad, Wizz Air and Ryanair dates, checked twice a day, with links to apply.');

const QUICK: [EventType, string][] = [['walk-in', 'Walk in'], ['register', 'Register first'], ['invite', 'Invitation only']];

export default function OpenDays() {
  const { events, filters, setFilters, saved, toggleSave, fresh, updated, refresh, refreshing, refreshFailed } = useStore();
  const [sheet, setSheet] = useState(false);
  const list = useMemo(() => applyFilters(events, filters, airlineName, fresh), [events, filters, fresh]);
  const sections = useMemo(() => {
    const m = new Map<string, { title: string; sub: string; data: OpenDay[] }>();
    for (const e of list) {
      const k = e.date ?? e.month;
      if (!m.has(k)) m.set(k, { title: e.date ? longDate(e.date) : monthName(e.month), sub: e.date ? daysText(daysLeft(e)!) : 'Day not announced yet', data: [] });
      m.get(k)!.data.push(e);
    }
    return [...m.values()];
  }, [list]);
  const n = countFilters(filters);
  const age = daysOld(updated);
  const setType = (t: EventType) => setFilters({ ...filters, types: filters.types.length === 1 && filters.types[0] === t ? [] : [t] });

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Crew Open Days" />
      <View style={s.tools}>
        <View style={s.in}>
          <View style={u.row}>
            <View style={s.search}>
              <Icon name="search" size={18} color={C.muted} />
              <TextInput value={filters.q} onChangeText={(q) => setFilters({ ...filters, q })} placeholder="City, country or airline" placeholderTextColor={C.muted} accessibilityLabel="Search open days" autoCorrect={false} returnKeyType="search" style={s.input} />
              {!!filters.q && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setFilters({ ...filters, q: '' })} hitSlop={10}><Icon name="close-circle" size={18} color={C.muted} /></Pressable>}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={n ? `Filters, ${n} on` : 'Filters'} onPress={() => setSheet(true)} style={[s.filter, n > 0 && { backgroundColor: C.navy, borderColor: C.navy }]}>
              <Icon name="options-outline" size={20} color={n ? '#fff' : C.navy} />{n > 0 && <Text style={s.filterN}>{n}</Text>}
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
            {fresh.size > 0 && <Chip label="New" count={fresh.size} on={filters.onlyNew} onPress={() => setFilters({ ...filters, onlyNew: !filters.onlyNew })} />}
            {QUICK.map(([t, label]) => <Chip key={t} label={label} on={filters.types.includes(t)} onPress={() => setType(t)} />)}
          </ScrollView>
        </View>
      </View>
      <SectionList
        sections={sections} keyExtractor={(e) => e.id} stickySectionHeadersEnabled initialNumToRender={14}
        refreshControl={DATA_URL ? <RefreshControl refreshing={refreshing} onRefresh={refresh} /> : undefined}
        ListHeaderComponent={
          <View style={s.info}>
            <Text style={u.small}>{list.length} {list.length === 1 ? 'day' : 'days'}. Dates checked {shortDate(updated.slice(0, 10))}. Airlines can change them, so check the official page before you travel.</Text>
            {(refreshFailed || age > 3) && <Text style={[u.small, { color: C.red }]}>{refreshFailed ? 'Could not load the newest dates. You are seeing the last saved list.' : `This list is ${age} days old.`}</Text>}
          </View>}
        renderSectionHeader={({ section }) => (
          <View style={s.head}><Text accessibilityRole="header" style={s.headText}>{section.title}</Text><Text style={s.headSub}>{section.sub}</Text></View>
        )}
        renderItem={({ item }) => <EventRow event={item} saved={!!saved[item.id]} isNew={fresh.has(item.id)} onSave={toggleSave} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <T style={{ textAlign: 'center' }}>No open days match your search. Try a nearby country, or clear the filters.</T>
            <Button label="Clear search and filters" kind="line" onPress={() => setFilters(NO_FILTERS)} />
          </View>}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
      <FilterSheet open={sheet} onClose={() => setSheet(false)} />
    </View>
  );
}
const s = StyleSheet.create({
  tools: { backgroundColor: C.navy, paddingHorizontal: 16, paddingBottom: 14 }, in: { width: '100%', maxWidth: MAX, alignSelf: 'center' },
  search: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12 },
  input: { flex: 1, minWidth: 0, height: 46, fontFamily: F.r, fontSize: 16, color: C.text },
  filter: { height: 46, minWidth: 46, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#fff', flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  filterN: { fontFamily: F.s, fontSize: 14, color: '#fff' },
  info: { width: '100%', maxWidth: MAX, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  head: { width: '100%', maxWidth: MAX, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', backgroundColor: C.bg, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  headText: { fontFamily: F.s, fontSize: 15, color: C.navy }, headSub: { fontFamily: F.r, fontSize: 13, color: C.muted },
  empty: { padding: 32, gap: 16, width: '100%', maxWidth: MAX, alignSelf: 'center' },
});
