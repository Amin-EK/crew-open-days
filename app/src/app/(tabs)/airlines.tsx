import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { H, Icon, Page, T, TopBar, u } from '../../components/ui';
import { AIRLINES, type Airline } from '../../data/airlines';
import { NO_FILTERS } from '../../lib/events';
import { openPage } from '../../lib/links';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';
import { pageMeta } from '../../lib/meta';

export const generateMetadata = pageMeta('/airlines', 'Airline cabin crew careers pages', 'Official cabin crew careers pages for 19 airlines, with their open days.');

export default function Airlines() {
  const { events, setFilters } = useStore();
  const router = useRouter();
  const count = (id: string) => events.filter((e) => e.airline === id).length;
  const row = (a: Airline) => {
    const n = count(a.id);
    return (
      <View key={a.id} style={[u.card, s.row]}>
        <View style={{ flex: 1 }}>
          <Text style={u.strong}>{a.name}</Text><Text style={u.small}>{a.base}</Text>
          {n > 0 && <Pressable accessibilityRole="button" onPress={() => { setFilters({ ...NO_FILTERS, airlines: [a.id] }); router.navigate('/'); }} style={s.days}><Text style={s.link}>See {n} open {n === 1 ? 'day' : 'days'}</Text></Pressable>}
        </View>
        <Pressable accessibilityRole="link" accessibilityLabel={`Open the ${a.name} careers page`} onPress={() => openPage(a.careers)} style={({ pressed }) => [s.go, pressed && u.pressed]}>
          <Text style={s.goText}>Careers page</Text><Icon name="open-outline" size={16} />
        </Pressable>
      </View>
    );
  };
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Airlines" />
      <Page>
        <H>Open days in this app</H>
        {AIRLINES.filter((a) => a.tracked).map(row)}
        <H>Apply on their website</H>
        <T style={{ marginBottom: 12 }}>We found no public list of dates for these airlines. Check their careers page for jobs and events.</T>
        {AIRLINES.filter((a) => !a.tracked).map(row)}
      </Page>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, paddingVertical: 12 },
  days: { minHeight: 40, justifyContent: 'center' }, link: { fontFamily: F.m, fontSize: 14, color: C.blue, textDecorationLine: 'underline' },
  go: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: C.line }, goText: { fontFamily: F.m, fontSize: 14, color: C.navy },
});
