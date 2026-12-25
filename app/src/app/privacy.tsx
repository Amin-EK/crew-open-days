import { Pressable, Text } from 'react-native';
import { H, Page, T } from '../components/ui';
import { openPage } from '../lib/links';
import { pageMeta } from '../lib/meta';
import { C, F } from '../lib/theme';

export const generateMetadata = pageMeta('/privacy', 'Privacy, Crew Open Days', 'What Crew Open Days stores and what it does not.');

export default function Privacy() {
  return (
    <Page>
      <H>What we store</H>
      <T>Crew Open Days has no account and no login. Your saved days, application status, notes, checklist and reminders stay on your device. We cannot see them. Clearing the app or browser data deletes them.</T>
      <H>What other services see</H>
      <T>The app downloads the list of open days from GitHub Pages. GitHub can record your IP address for security, as any web host does. We use no ads and no tracking tools.</T>
      <T style={{ marginTop: 10 }}>Airline pages, Google Maps, Google Calendar and our store open outside the app. Their own privacy rules apply there.</T>
      <H>Who runs this app</H>
      <T>Gulf Crew Prep, by Undici Studios. </T>
      <Pressable accessibilityRole="link" onPress={() => openPage('https://undici.lol/contact')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: F.m, fontSize: 15, color: C.blue, textDecorationLine: 'underline' }}>Contact us</Text></Pressable>
      <T style={{ marginTop: 20 }}>Last updated 25 December 2026.</T>
    </Page>
  );
}
