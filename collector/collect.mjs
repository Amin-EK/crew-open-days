// Reads the public recruitment-event pages of each airline and writes one clean list.
// Run: node collector/collect.mjs        No installs needed.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { places, regions } from './places.mjs';

/** One tidy line. Drops stray quotes, and a contact person's name when a page lists one after the street. */
function cleanVenue(raw) {
  const lines = raw.split('\n').map((l) => l.replace(/["“”]/g, '').trim()).filter(Boolean);
  const kept = lines.filter((l, n) => !(n > 0 && /\d/.test(lines.slice(0, n).join(' ')) && /^\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+,$/u.test(l)));
  return kept.map((l) => l.replace(/[,\s]+$/, '')).join(', ');
}

const OUT = fileURLToPath(new URL('../data/open-days.json', import.meta.url));
const APP_COPY = fileURLToPath(new URL('../app/src/data/open-days.json', import.meta.url));
const UA = 'Mozilla/5.0 (compatible; CrewOpenDaysBot/1.0)';
const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const now = new Date();
const today = now.toISOString().slice(0, 10);
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { events: [], sources: {} };

const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return r.text();
};
const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(nbsp|ndash|mdash|amp|quot|apos|uuml|euml|eacute|ouml|auml);/g, (_, n) =>
    ({ nbsp: ' ', ndash: '–', mdash: '—', amp: '&', quot: '"', apos: "'", uuml: 'ü', euml: 'ë', eacute: 'é', ouml: 'ö', auml: 'ä' })[n]);
const text = (h) => decode(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '\n'))
  .replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
const iso = (y, m, d) => {
  const t = new Date(Date.UTC(y, m, d));
  return t.getUTCMonth() === m && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null;
};
const fullDate = (s) => {
  const m = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(20\d\d)/);
  const mi = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  return mi < 0 ? null : iso(+m[3], mi, +m[1]);
};
const time24 = (s) => {
  const m = s?.match(/(\d{1,2})(?:[.:](\d\d))?\s*(am|pm)/i);
  if (!m) return null;
  return `${String((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)).padStart(2, '0')}:${m[2] ?? '00'}`;
};
const place = (name) => {
  const p = places[name.toLowerCase()];
  if (!p) throw new Error(`Unknown place "${name}": add it to collector/places.mjs`);
  return p;
};
// Spelling as people search for it (the airline pages have typos and variants).
const cityName = (n) => ({ "Cluj-Napuca": "Cluj-Napoca", "Hong Kong City": "Hong Kong", "Singapore City": "Singapore" })[n] ?? n;
const canonical = (n) => ({ 'The Netherlands': 'Netherlands', USA: 'United States', UK: 'United Kingdom', Türkiye: 'Turkey', Bosnia: 'Bosnia and Herzegovina', Czechia: 'Czech Republic' })[n] ?? n;
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const warnings = [];
// One unreadable listing must not hide the rest, but it must be reported.
const each = async (items, fn) => (await Promise.all(items.map(async (x) => {
  try { return await fn(x); } catch (e) { warnings.push(e.message); return null; }
}))).filter(Boolean);

const collectors = {
  async emirates() {
    const html = await get('https://www.emiratesgroupcareers.com/cabin-crew/');
    const blocks = html.split('class="cc_events_item"').slice(1);
    return each(blocks, (b) => {
      const country = canonical(decode(b.match(/data-country="([^"]*)"/)[1]).trim());
      // "Postponed" and "Recruiting now" cards have no date, so they are not events.
      if (/Postponed|Recruiting now/i.test(text(b.slice(0, 2500)))) return null;
      const label = text(b.match(/class="_country">([\s\S]*?)<\/div>/)[1]);
      const [, d, mon] = text(b.match(/class="_date[^>]*>([\s\S]*?)<\/div>/)[1]).match(/(\d{1,2})\s+([A-Za-z]{3})/) ?? [];
      const m = MONTHS.findIndex((x) => x.startsWith(mon?.toLowerCase()));
      if (m < 0) throw new Error(`Emirates: no date for ${label}`);
      // The page gives no year: an early month seen late in the year means next year.
      const year = now.getUTCFullYear() + (m < now.getUTCMonth() - 2 ? 1 : 0);
      const walkIn = /data-eventtype="open-day"/.test('data-eventtype' + b.split('data-eventtype')[1]);
      const address = b.match(/address-details">([\s\S]*?)<\/div>/)?.[1];
      const pin = b.match(/<a href="(https:\/\/[^"]+)"[^>]*class="_pin_link">([\s\S]*?)<\/a>/);
      return {
        city: cityName(label.split(',')[0].trim()), country, type: walkIn ? 'walk-in' : 'invite',
        date: iso(year, m, +d), time: time24(text(b.match(/class="_time">([^<]*)/)?.[1] ?? '')),
        venue: (walkIn && address && cleanVenue(text(address))) || null, map: walkIn && pin ? pin[1] : null,
        apply: 'https://www.emiratesgroupcareers.com/cabin-crew/',
      };
    });
  },
  async etihad() {
    const html = await get('https://careers.etihad.com/teams/cabin-crew');
    const rows = [...html.matchAll(/class="_location_[^>]*>([^<]*)<\/span><div[^>]*><span class="_date_[^>]*>([^<]*)<\/span>[\s\S]{0,300}?<a[^>]*href="([^"]*)"/g)];
    return each(rows, ([, loc, when, href]) => {
      const p = place(decode(loc).trim());
      const m = when.trim().match(/^(?:(\d{1,2})\s+)?([A-Za-z]+)\s+(20\d\d)$/);
      const mi = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
      if (mi < 0) throw new Error(`Etihad: cannot read date "${when}"`);
      return {
        city: p.city, country: p.country, type: 'register',
        date: m[1] ? iso(+m[3], mi, +m[1]) : null, month: `${m[3]}-${String(mi + 1).padStart(2, '0')}`,
        time: null, venue: null, map: null, apply: href.trim(),
      };
    });
  },
  async wizzair() {
    const [list, events] = await Promise.all([
      get('https://careers.wizzair.com/go/Cabin-Crew-Jobs/5258701/'),
      get('https://careers.wizzair.com/content/EventsCabinCrew/'),
    ]);
    const jobs = [...new Set([...list.matchAll(/href="(\/job\/[^"]*Recruitment-Day[^"]*)"/g)].map((m) => decode(m[1])))];
    const open = await each(jobs, async (path) => {
      const url = 'https://careers.wizzair.com' + path;
      const html = await get(url);
      const t = text(html);
      const title = t.match(/Cabin Crew Recruitment Day\s*[-–]\s*([^\n]+)/)[1];
      const where = html.match(/Location:([\s\S]*?)<\/p>/)?.[1];
      const name = title.split(/\s*[-–(]\s*|\s+for\s+/)[0].trim();
      const p = place(name);
      return {
        city: p.city, country: p.country, type: 'register', date: fullDate(title),
        time: time24(t.match(/Date and time:\s*([^\n]+(?:\n[^\n]+)?)/i)?.[1]),
        venue: where ? text(where).replace(/\n+/g, ', ').replace(/, ,/g, ',') : null, map: null, apply: url,
      };
    });
    const closed = await each([...text(events).matchAll(/([A-Z][A-Z ,]+) \(for[^)]*\)\nLocation:\s*([^\n]*)\nStart:\s*([^\n]*)\nDate:\s*([^\n]*)\nRegistration CLOSED/g)], (m) => {
      const p = place(m[1].trim());
      return {
        city: p.city, country: p.country, type: 'register', full: true, date: fullDate(m[4]), time: time24(m[3]),
        venue: m[2].trim(), map: null, apply: 'https://careers.wizzair.com/content/EventsCabinCrew/',
      };
    });
    return [...open, ...closed];
  },
  async ryanair() {
    const xml = await get('https://careers.ryanair.com/wp-sitemap-posts-ryanair-jobs-job-1.xml');
    const urls = [...xml.matchAll(/<loc>([^<]*cabin-crew[^<]*recruitment-day[^<]*)<\/loc>/g)].map((m) => m[1]);
    return each(urls, async (url) => {
      const t = text(await get(url));
      const title = t.match(/Cabin Crew Recruitment Day\s*[-–]\s*([^\n]+)/)?.[1] ?? '';
      const p = place(title.replace(/\s*[-–]?\s*\d{1,2}(st|nd|rd|th)?\s+\w+\s+20\d\d.*/, '').trim());
      const date = fullDate(title);
      const inBody = fullDate(t.match(/\nDate:\s*([^\n]+(?:\n[^\n]+)?)/)?.[1] ?? '');
      if (inBody && inBody !== date) throw new Error(`Ryanair ${p.city}: title says ${date}, page says ${inBody}. Left out.`);
      return {
        city: p.city, country: p.country, type: 'invite', date,
        time: null, venue: null, map: null, apply: url,
      };
    });
  },
};

const sources = {}, events = [];
await Promise.all(Object.entries(collectors).map(async ([airline, run]) => {
  const before = old.events.filter((e) => e.airline === airline);
  try {
    const found = await run();
    if (!found.length && before.length > 3) throw new Error('page answered but no events were found; the page may have changed');
    const seen = new Set();
    for (const e of found) {
      e.month ??= e.date?.slice(0, 7);
      if (!e.month) { warnings.push(`${airline} ${e.city}: no date`); continue; }
      const region = regions[e.country];
      if (!region) { warnings.push(`${airline}: country "${e.country}" has no region`); continue; }
      const id = [airline, slug(e.city), e.date ?? e.month, e.type].join('_');
      if (seen.has(id)) continue;
      seen.add(id);
      events.push({ id, airline, full: false, ...e, region });
    }
    sources[airline] = { ok: true, checked: now.toISOString(), count: seen.size };
  } catch (e) {
    warnings.push(`${airline}: ${e.message} (kept the last good list)`);
    events.push(...before);
    sources[airline] = { ...old.sources[airline], ok: false, count: before.length };
  }
}));

const upcoming = events
  .filter((e) => (e.date ? e.date >= today : e.month >= today.slice(0, 7)))
  .sort((a, b) => (a.date ?? a.month + '-99').localeCompare(b.date ?? b.month + '-99') || a.city.localeCompare(b.city));
const out = JSON.stringify({ version: 1, updated: now.toISOString(), sources, events: upcoming }, null, 1);
writeFileSync(OUT, out);
if (existsSync(fileURLToPath(new URL('../app/src/data/', import.meta.url)))) writeFileSync(APP_COPY, out);

console.log(`${upcoming.length} upcoming events`, Object.fromEntries(Object.entries(sources).map(([k, v]) => [k, `${v.ok ? 'ok' : 'FAILED'} ${v.count}`])));
for (const w of warnings) console.log('WARNING', w);
if (Object.values(sources).some((s) => !s.ok)) process.exitCode = 1;
