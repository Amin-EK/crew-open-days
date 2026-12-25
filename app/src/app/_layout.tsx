import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, useFonts } from '@expo-google-fonts/poppins';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { StoreProvider } from '../lib/store';
import { C, F } from '../lib/theme';

/** In the phone apps, a day opened from a link gets a back button. The web page has its own link to the list. */
export const unstable_settings = Platform.OS === 'web' ? {} : { initialRouteName: '(tabs)' };

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [loaded, failed] = useFonts({ ...Ionicons.font, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });
  useEffect(() => { if (loaded || failed) SplashScreen.hideAsync().catch(() => {}); }, [loaded, failed]);
  // On the web the text must be in the page itself, so search engines can read it.
  if (!loaded && !failed && Platform.OS !== 'web') return null;
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.navy }, headerTintColor: '#fff', headerTitleStyle: { fontFamily: F.s, fontSize: 17 }, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Open days' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
        <Stack.Screen name="event/[id]" options={{ title: 'Open day' }} />
      </Stack>
    </StoreProvider>
  );
}
