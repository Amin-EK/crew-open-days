import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../components/ui';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';


const icon = (on: IconName, off: IconName) => function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
  return <Icon name={focused ? on : off} size={23} color={color as string} />;
};
export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  const n = Object.keys(useStore().saved).length;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarLabelPosition: 'below-icon', tabBarActiveTintColor: C.navy, tabBarInactiveTintColor: C.muted, tabBarLabelStyle: { fontFamily: F.m, fontSize: 12, lineHeight: 17 }, tabBarStyle: { height: 70 + bottom, paddingTop: 4, paddingBottom: 6 + bottom }, sceneStyle: { backgroundColor: C.bg }, tabBarBadgeStyle: { backgroundColor: C.goldText, color: '#fff' } }}>
      <Tabs.Screen name="index" options={{ title: 'Open days', tabBarIcon: icon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: icon('bookmark', 'bookmark-outline'), tabBarBadge: n || undefined }} />
      <Tabs.Screen name="prepare" options={{ title: 'Prepare', tabBarIcon: icon('checkbox', 'checkbox-outline') }} />
      <Tabs.Screen name="airlines" options={{ title: 'Airlines', tabBarIcon: icon('airplane', 'airplane-outline') }} />
    </Tabs>
  );
}
