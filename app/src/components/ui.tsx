import Ionicons from './Icon';
import { type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, MAX } from '../lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const Icon = ({ name, size = 20, color = C.navy }: { name: IconName; size?: number; color?: string }) => <Ionicons name={name} size={size} color={color} />;

export const T = ({ style, ...p }: TextProps) => <Text {...p} style={[u.t, style]} />;
export const H = ({ children }: { children: ReactNode }) => <Text accessibilityRole="header" style={u.h}>{children}</Text>;

export function Button({ label, icon, onPress, kind = 'main' }: { label: string; icon?: IconName; onPress: () => void; kind?: 'main' | 'line' }) {
  const main = kind === 'main';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [u.btn, main ? u.btnMain : u.btnLine, pressed && u.pressed]}>
      {icon && <Icon name={icon} size={18} color={main ? '#fff' : C.navy} />}
      <Text style={[u.btnText, main && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, count }: { label: string; on: boolean; onPress: () => void; count?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} aria-pressed={on} onPress={onPress} style={({ pressed }) => [u.chip, on && u.chipOn, pressed && u.pressed]}>
      <Text style={[u.chipText, on && { color: '#fff' }]}>{label}{count !== undefined && <Text style={{ color: on ? '#CBD5E3' : C.muted }}>  {count}</Text>}</Text>
    </Pressable>
  );
}

export function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[u.top, { paddingTop: top + 14 }]}>
      <View style={u.topIn}><Text accessibilityRole="header" style={u.topTitle}>{title}</Text>{right}</View>
    </View>
  );
}

export const Page = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <ScrollView style={{ flex: 1 }} contentContainerStyle={[u.page, style]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
);

export const u = StyleSheet.create({
  t: { fontFamily: F.r, fontSize: 15, lineHeight: 23, color: C.text },
  h: { fontFamily: F.s, fontSize: 18, lineHeight: 26, color: C.navy, marginTop: 28, marginBottom: 10 },
  btn: { minHeight: 48, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnMain: { backgroundColor: C.navy }, btnLine: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  btnText: { fontFamily: F.s, fontSize: 15, color: C.navy, textAlign: 'center', flexShrink: 1 },
  pressed: { opacity: 0.7 },
  chip: { minHeight: 40, justifyContent: 'center', borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, paddingHorizontal: 14 },
  chipOn: { backgroundColor: C.navy, borderColor: C.navy }, chipText: { fontFamily: F.m, fontSize: 14, color: C.text },
  top: { backgroundColor: C.navy, paddingBottom: 14, paddingHorizontal: 16 },
  topIn: { width: '100%', maxWidth: MAX, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  topTitle: { fontFamily: F.b, fontSize: 22, lineHeight: 30, color: '#fff' },
  page: { width: '100%', maxWidth: MAX, alignSelf: 'center', padding: 16, paddingBottom: 40 },
  card: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { fontFamily: F.r, fontSize: 13, lineHeight: 20, color: C.muted },
  strong: { fontFamily: F.s, fontSize: 15, lineHeight: 22, color: C.text },
});
