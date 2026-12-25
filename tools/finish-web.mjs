// After "expo export": adds the live list, the not-found page, the sitemap and robots.txt.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const SITE = 'https://app.undici.lol';
copyFileSync(at('data/open-days.json'), at('app/dist/open-days.json'));
copyFileSync(at('app/dist/+not-found.html'), at('app/dist/404.html'));
const { events, updated } = JSON.parse(readFileSync(at('data/open-days.json'), 'utf8'));
const paths = ['/', '/airlines', '/prepare', '/privacy', ...events.map((e) => `/event/${e.id}`)];
const missing = paths.filter((p) => !existsSync(at(`app/dist${p === '/' ? '/index' : p}.html`)));
if (missing.length) { console.error('Pages missing from the build:', missing.slice(0, 5)); process.exit(1); }
writeFileSync(at('app/dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${updated.slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(at('app/dist/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /saved\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${paths.length} pages ready`);
