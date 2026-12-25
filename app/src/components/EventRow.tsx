import { useRouter } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { airlineName } from '../data/airlines';
import { TYPES, type OpenDay } from '../lib/events';
import { C, F, MAX } from '../lib/theme';
import { Icon } from './ui';

export const Tag = ({ text, fg, bg }: { text: string; fg: string; bg: string }) => (
  <View style={[s.tag, { backgroundColor: bg }]}><Text style={[s.tagText, { color: fg }]}>{text}</Text></View>
);

type Props = { event: OpenDay; saved: boolean; isNew?: boolean; onSave: (e: OpenDay) => void; note?: string };
export const EventRow = memo(function EventRow({ event: e, saved, isNew, onSave, note }: Props) {
  const router = useRouter();
  const t = TYPES[e.type];
  return (
    <View style={s.row}>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/event/${encodeURIComponent(e.id)}`)} style={({ pressed }) => [s.main, pressed && { opacity: 0.6 }]}>
        <Text style={s.city}>{e.city}<Text style={s.country}>  {e.country}</Text></Text>
        <Text style={s.air}>{airlineName(e.airline)}{e.time ? `, ${e.time}` : ''}</Text>
        <View style={s.tags}>
          {e.full ? <Tag text="Full" fg={C.red} bg={C.redBg} /> : <Tag text={t.short} fg={t.fg} bg={t.bg} />}
          {isNew && <Tag text="New" fg="#fff" bg={C.goldText} />}
          {note && <Text style={s.note}>{note}</Text>}
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${e.city}, ${airlineName(e.airline)}`} accessibilityState={{ selected: saved }} onPress={() => onSave(e)} style={s.save}>
        <Icon name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={saved ? C.gold : C.muted} />
      </Pressable>
    </View>
  );
});

const s = StyleSheet.create({
  row: { width: '100%', maxWidth: MAX, alignSelf: 'center', flexDirection: 'row', backgroundColor: C.card, borderBottomWidth: 1, borderColor: C.line },
  main: { flex: 1, paddingLeft: 16, paddingVertical: 12 },
  city: { fontFamily: F.s, fontSize: 17, lineHeight: 24, color: C.navy }, country: { fontFamily: F.r, fontSize: 14, color: C.muted },
  air: { fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 6 },
  tag: { borderRadius: 5, paddingHorizontal: 8, paddingVertical: 2 }, tagText: { fontFamily: F.m, fontSize: 12, lineHeight: 18 },
  note: { fontFamily: F.r, fontSize: 13, color: C.muted, flexShrink: 1 },
  save: { width: 56, alignItems: 'center', justifyContent: 'center' },
});
