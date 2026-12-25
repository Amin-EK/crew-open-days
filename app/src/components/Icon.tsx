import Ionicons from '@expo/vector-icons/Ionicons';
import { useSyncExternalStore, type ComponentProps } from 'react';
import { View } from 'react-native';

const never = () => () => {};

/** The pre-built web pages have no icon font, so the first render keeps an empty space of the same size. */
export default function Icon(props: ComponentProps<typeof Ionicons>) {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return ready ? <Ionicons {...props} /> : <View style={{ width: props.size, height: props.size }} />;
}
