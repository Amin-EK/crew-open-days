import { Pressable, Text, View } from 'react-native';
import type { Service } from '../config';
import { openPage } from '../lib/links';
import { C, F } from '../lib/theme';
import { u } from './ui';

export const ServiceCard = ({ service: x }: { service: Service }) => (
  <Pressable accessibilityRole="link" onPress={() => openPage(x.url)} style={({ pressed }) => [u.card, u.row, { gap: 12, marginBottom: 10 }, pressed && u.pressed]}>
    <View style={{ flex: 1 }}><Text style={u.strong}>{x.title}</Text><Text style={u.small}>{x.text}</Text></View>
    <Text style={{ fontFamily: F.s, fontSize: 16, color: C.goldText }}>{x.price}</Text>
  </Pressable>
);
