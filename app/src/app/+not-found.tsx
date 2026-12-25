import { useRouter } from 'expo-router';
import { Button, Page, T } from '../components/ui';

export default function NotFound() {
  const router = useRouter();
  return <Page><T style={{ marginVertical: 24 }}>This page or open day is no longer here.</T><Button label="See open days" onPress={() => router.navigate('/')} /></Page>;
}
