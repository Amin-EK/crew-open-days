import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ServiceCard } from '../../components/ServiceCard';
import { Button, H, Icon, Page, T, TopBar, u } from '../../components/ui';
import { SERVICES } from '../../config';
import { CHECKLIST, QUESTIONS } from '../../data/prepare';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';
import { pageMeta } from '../../lib/meta';

export const generateMetadata = pageMeta('/prepare', 'Prepare for a cabin crew open day', 'A checklist and practice interview questions for your cabin crew open day.');

const TOTAL = CHECKLIST.reduce((n, g) => n + g.items.length, 0);

export default function Prepare() {
  const { done, toggleDone, clearDone } = useStore();
  const router = useRouter();
  const [q, setQ] = useState(0);
  const [tip, setTip] = useState(false);
  const go = (d: number) => { setQ((q + d + QUESTIONS.length) % QUESTIONS.length); setTip(false); };
  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Prepare" />
      <Page>
        <H>Practise one question</H>
        <View style={[u.card, { gap: 14 }]}>
          <Text style={u.small}>Question {q + 1} of {QUESTIONS.length}. Answer out loud before you open the tip.</Text>
          <Text style={s.q}>{QUESTIONS[q][0]}</Text>
          {tip ? <T>{QUESTIONS[q][1]}</T> : <Pressable accessibilityRole="button" onPress={() => setTip(true)} style={s.tip}><Text style={s.link}>Show the tip</Text></Pressable>}
          <View style={u.row}>
            <View style={{ flex: 1 }}><Button label="Back" kind="line" onPress={() => go(-1)} /></View>
            <View style={{ flex: 1 }}><Button label="Next" onPress={() => go(1)} /></View>
          </View>
        </View>

        <View style={s.between}><H>Your checklist</H><Text style={[u.small, { marginTop: 18 }]}>{done.length} of {TOTAL} done</Text></View>
        {CHECKLIST.map((g) => (
          <View key={g.group} style={[u.card, { marginBottom: 12, paddingVertical: 8 }]}>
            <Text style={[u.strong, { color: C.navy, paddingVertical: 6 }]}>{g.group}</Text>
            {g.items.map(([id, label]) => {
              const on = done.includes(id);
              return (
                <Pressable key={id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => toggleDone(id)} style={s.item}>
                  <Icon name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? C.green : C.muted} />
                  <T style={[{ flex: 1 }, on && { color: C.muted }]}>{label}</T>
                </Pressable>
              );
            })}
          </View>
        ))}
        {done.length > 0 && <Button label="Start the checklist again" kind="line" onPress={clearDone} />}

        <H>Stay safe</H>
        <T>Do not pay anyone for a place at an open day or for a job offer. Apply only through the airline page this app opens, and check that the address belongs to the airline before you share your passport.</T>

        <H>Help from Gulf Crew Prep</H>
        {SERVICES.map((x) => <ServiceCard key={x.url} service={x} />)}
        <Text style={[u.small, { marginTop: 20 }]}>Independent guide. Not affiliated with any airline. A place at an open day or a job is never guaranteed. Parts of this app were made with AI tools.</Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/privacy')} style={s.tip}><Text style={s.link}>Privacy</Text></Pressable>
      </Page>
    </View>
  );
}
const s = StyleSheet.create({
  q: { fontFamily: F.s, fontSize: 20, lineHeight: 29, color: C.navy }, tip: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: F.m, fontSize: 15, color: C.blue, textDecorationLine: 'underline' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 6 },
});
