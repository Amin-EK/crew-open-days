import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { EventRow } from '../../components/EventRow';
import { Button, H, Page, T, TopBar } from '../../components/ui';
import { daysLeft, daysText, isUpcoming, monthName, shortDate } from '../../lib/events';
import { useStore } from '../../lib/store';
import { pageMeta } from '../../lib/meta';

export const generateMetadata = pageMeta('/saved', 'Saved open days', 'Your saved cabin crew open days, application status and notes.');

export default function SavedDays() {
  const { saved, toggleSave } = useStore();
  const router = useRouter();
  const all = Object.values(saved).sort((a, b) => (a.event.date ?? `${a.event.month}-99`).localeCompare(b.event.date ?? `${b.event.month}-99`));
  const groups = [['Coming up', all.filter((x) => isUpcoming(x.event))], ['Past', all.filter((x) => !isUpcoming(x.event)).reverse()]] as const;
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Saved" />
      <Page>
        {!all.length && (
          <View style={{ gap: 16, paddingTop: 24 }}>
            <T>Tap the bookmark on an open day to keep it here. You can then follow your application, add notes and set a reminder.</T>
            <Button label="See open days" onPress={() => router.navigate('/')} />
          </View>
        )}
        {groups.map(([title, list]) => list.length > 0 && (
          <View key={title}>
            <H>{title}</H>
            {list.map(({ event: e, stage }) => (
              <EventRow key={e.id} event={e} saved onSave={toggleSave} note={`${stage}. ${e.date ? `${shortDate(e.date)}, ${daysText(daysLeft(e)!).toLowerCase()}` : monthName(e.month)}`} />
            ))}
          </View>
        ))}
      </Page>
    </View>
  );
}
