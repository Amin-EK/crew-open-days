import { Platform } from 'react-native';

/** The public address of the web version. The phone apps read the fresh list from it too. */
export const SITE = 'https://app.undici.lol';
export const DATA_URL = Platform.OS === 'web' ? '/open-days.json' : `${SITE}/open-days.json`;

const STORE = 'https://undici.lol';

export type Service = { title: string; text: string; price: string; url: string; webOnly: boolean };

/**
 * Apple (rules 3.1.1 and 3.1.3) does not let phone apps send people to a website to buy
 * digital files, outside the US store. So paid PDFs show on the web version only.
 * The free guide and the CV review (a service done outside the app) show everywhere.
 */
const ALL: Service[] = [
  { title: 'Free guide: 12 reasons candidates get cut', text: 'The common mistakes, and what to do instead.', price: 'Free', url: `${STORE}/b/PWGsB`, webOnly: false },
  { title: 'CV and photo review', text: 'Send your CV and photo and get notes by email on what to fix.', price: '$19', url: `${STORE}/b/v6rcJ`, webOnly: false },
  { title: 'Interview Pack', text: 'Practice for the interview part of the day.', price: '$9', url: `${STORE}/b/4iO6h`, webOnly: true },
  { title: 'Playbook, Essentials', text: 'The Gulf Cabin Crew Playbook (PDF).', price: '$27', url: `${STORE}/b/6XV92`, webOnly: true },
  { title: 'Playbook, Complete Edition', text: 'The Playbook plus CV template, interview answers and 150 AI practice prompts.', price: '$47', url: `${STORE}/b/lVOYD`, webOnly: true },
];
export const SERVICES = ALL.filter((s) => Platform.OS === 'web' || !s.webOnly);
