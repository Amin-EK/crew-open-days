# Crew Open Days

An app for iPhone, Android and the web that lists cabin crew open days and sends people to the airline's own page to apply.

- `collector/` reads the airline pages and writes `data/open-days.json`. Run `node collector/collect.mjs`.
- `app/` is the app (Expo SDK 58). Everything you may want to edit is in `app/src/config.ts` (services, prices, data address), `app/src/data/airlines.ts` and `app/src/data/prepare.ts`.
- `tools/serve.mjs` shows the built web version on this computer.

## Web version
The workflow in `.github/workflows/update.yml` reads the airline pages twice a day, saves the list, builds the site and puts it on GitHub Pages at https://app.undici.lol.

To see it on this computer: `cd app`, `npx expo export --platform web`, `node ../tools/finish-web.mjs`, `node ../tools/serve.mjs`, then open http://localhost:8090

## Before the stores
1. **Accounts.** Apple Developer Program and Google Play Console. You create and pay for both yourself.
2. **Google testing.** A new personal account needs 12 testers for 14 days in a row before the public launch.
3. **Privacy page.** Use https://app.undici.lol/privacy.
4. **Build.** `npx eas-cli@latest build --platform all`. No Mac needed.

## Rules built in
- Paid PDFs show on the web version only. Apple does not allow phone apps to send people to a website to buy digital files, outside the US store. To sell them in the phone app, add in-app purchase.
- No airline logos. "Independent guide. Not affiliated with any airline." stays visible.
- If an airline page cannot be read, the last good list for that airline is kept and the run is marked failed.
