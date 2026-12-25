import type { Metadata } from 'expo-router/server';
import { SITE } from '../config';

export const pageMeta = (path: string, title: string, description: string) => (): Metadata => ({
  title, description, alternates: { canonical: SITE + path },
  openGraph: { title, description, url: SITE + path, images: [`${SITE}/share.png`] },
});
