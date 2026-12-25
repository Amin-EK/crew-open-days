import { Link, useCanGoBack, useLocalSearchParams, useRouter } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Tag } from '../../components/EventRow';
import { Button, Chip, H, Icon, Page, T, u, type IconName } from '../../components/ui';
import { ServiceCard } from '../../components/ServiceCard';
import { SERVICES, SITE } from '../../config';
import { airlineName, airlinePage } from '../../data/airlines';
import feed from '../../data/open-days.json';
import { daysLeft, daysText, isUpcoming, monthName, shortDate, TYPES, whenText, type OpenDay } from '../../lib/events';
import { openCalendar, openMap, openPage, shareEvent } from '../../lib/links';
import { REMINDERS_SUPPORTED } from '../../lib/reminders';
import { STAGES, useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

const listed = feed.events as OpenDay[];
export const generateStaticParams = async () => listed.map((e) => ({ id: e.id }));
export async function generateMetadata(_: unknown, params: Record<string, string | string[]>): Promise<Metadata> {
  const e = listed.find((x) => x.id === params.id);
  if (!e) return { title: 'Cabin crew open day' };
  const title = `${airlineName(e.airline)} cabin crew ${e.type === 'walk-in' ? 'open day' : 'recruitment day'}, ${e.city}, ${e.date ? `${shortDate(e.date)} ${e.date.slice(0, 4)}` : monthName(e.month)}`;
  const description = `${TYPES[e.type].label}. ${whenText(e)}${e.time ? `, ${e.time} local time` : ''}, ${e.city}, ${e.country}. See the details and apply on the airline's own page.`;
  return { title, description, alternates: { canonical: `${SITE}/event/${e.id}` }, openGraph: { title, description, url: `${SITE}/event/${e.id}`, images: [`${SITE}/share.png`] } };
}

const Fact = ({ icon, children }: { icon: IconName; children: string }) => (
  <View style={s.fact}><Icon name={icon} size={20} color={C.gold} /><T style={{ flex: 1 }}>{children}</T></View>
);

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events, saved, toggleSave, patchSaved, toggleReminder, ready } = useStore();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const [msg, setMsg] = useState('');
  const live = events.find((x) => x.id === id);
  const mine = saved[id];
  const e = live ?? mine?.event;
  if (!e) {
    return ready ? <Page><T style={{ marginVertical: 24 }}>This open day is no longer on the list.</T><Button label="See open days" onPress={() => router.navigate('/')} /></Page> : null;
  }
  const t = TYPES[e.type];
  const left = daysLeft(e);
  const gone = !live && isUpcoming(e);
  const remind = async () => {
    const r = await toggleReminder(id);
    setMsg({ on: 'Reminder set. You will get a message a week before and the day before.', off: 'Reminder removed.', denied: 'Notifications are off for this app. Turn them on in your phone settings.', late: 'This day is too close for a reminder.' }[r]);
  };
  return (
    <Page>
      {!canGoBack && <Link href="/" style={s.all}>All open days</Link>}
      {gone && <View style={s.warn}><T style={{ color: C.red }}>The airline no longer lists this day. It may have moved or been cancelled. Check the official page.</T></View>}
      <View style={u.card}>
        <Text style={s.air}>{airlineName(e.airline)}</Text>
        <Text accessibilityRole="header" style={s.city}>{e.city}</Text>
        <Text style={s.country}>{e.country}</Text>
        <View style={[u.wrap, { marginTop: 10 }]}>
          {e.full && <Tag text="Full: registration closed" fg={C.red} bg={C.redBg} />}
          <Tag text={t.label} fg={t.fg} bg={t.bg} />
          {left !== null && <Tag text={daysText(left)} fg={C.navySoft} bg={C.bg} />}
        </View>
        <View style={s.cut} />
        <Fact icon="calendar-outline">{whenText(e)}</Fact>
        <Fact icon="time-outline">{e.time ? `${e.time}, local time` : 'Start time not listed. Check the airline page.'}</Fact>
        <Fact icon="location-outline">{e.venue ?? 'Venue not listed. Check the airline page.'}</Fact>
      </View>

      <H>How to attend</H>
      <T style={{ marginBottom: 14 }}>{e.full ? 'Registration is closed for this day. Check the airline page for the next one.' : t.how}</T>
      <Button icon="open-outline" label={e.full ? 'Open the airline page' : e.type === 'walk-in' ? 'See the official page and apply' : e.type === 'invite' ? 'Apply on the airline page' : 'Register on the airline page'} onPress={() => openPage(e.apply || airlinePage(e.airline))} />
      <View style={[u.wrap, { marginTop: 10 }]}>
        {e.venue && <View style={s.half}><Button kind="line" icon="map-outline" label="Map" onPress={() => openMap(e)} /></View>}
        {e.date && <View style={s.half}><Button kind="line" icon="calendar-outline" label="Calendar" onPress={() => openCalendar(e)} /></View>}
        <View style={s.half}><Button kind="line" icon="share-outline" label="Share" onPress={async () => { const r = await shareEvent(e); setMsg(r === 'copied' ? 'Details copied. Paste them in a message.' : r === 'failed' ? 'Could not copy the details.' : ''); }} /></View>
        <View style={s.half}><Button kind="line" icon={mine ? 'bookmark' : 'bookmark-outline'} label={mine ? 'Saved' : 'Save'} onPress={() => toggleSave(e)} /></View>
      </View>
      {!!msg && <Text accessibilityLiveRegion="polite" style={[u.small, { marginTop: 10 }]}>{msg}</Text>}

      {mine && (
        <View>
          <H>My application</H>
          <View style={u.wrap}>{STAGES.map((x) => <Chip key={x} label={x} on={mine.stage === x} onPress={() => patchSaved(id, { stage: x })} />)}</View>
          <TextInput value={mine.note} onChangeText={(note) => patchSaved(id, { note })} multiline placeholder="My notes: travel, hotel, questions" placeholderTextColor={C.muted} accessibilityLabel="My notes" style={s.notes} />
          <Text style={u.small}>Your notes stay on this device.</Text>
          {REMINDERS_SUPPORTED && e.date && left! > 0 && <View style={{ marginTop: 12 }}><Button kind="line" icon={mine.reminders.length ? 'notifications' : 'notifications-outline'} label={mine.reminders.length ? 'Remove reminder' : 'Remind me'} onPress={remind} /></View>}
        </View>
      )}
      <H>Get ready</H>
      <ServiceCard service={SERVICES[0]} />
      <Button kind="line" icon="checkbox-outline" label="Checklist and practice questions" onPress={() => router.navigate('/prepare')} />
      <Text style={[u.small, { marginTop: 20 }]}>Independent guide. Not affiliated with any airline. Dates come from the airline careers page and can change.</Text>
    </Page>
  );
}
const s = StyleSheet.create({
  air: { fontFamily: F.m, fontSize: 15, color: C.goldText }, city: { fontFamily: F.b, fontSize: 30, lineHeight: 40, color: C.navy }, country: { fontFamily: F.r, fontSize: 16, color: C.muted },
  cut: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#B9C3D1', marginVertical: 16 },
  fact: { flexDirection: 'row', gap: 12, marginBottom: 10 }, half: { flexGrow: 1, flexBasis: '46%' },
  all: { fontFamily: F.m, fontSize: 15, lineHeight: 44, color: C.blue, textDecorationLine: 'underline' },
  warn: { backgroundColor: C.redBg, borderRadius: 10, padding: 14, marginBottom: 12 },
  notes: { minHeight: 90, marginTop: 14, marginBottom: 6, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, fontFamily: F.r, fontSize: 16, lineHeight: 23, color: C.text, textAlignVertical: 'top' },
});
