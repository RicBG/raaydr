# Every get the app control opens the real store listing

**Board row 9789.** Ric, 29 December 2026 12:03: both apps are in the stores, and anywhere a button, badge or logo says to get the app, the matching store link has to be behind it.

## What was true before

"Get the app" in the header, the phone menu, the hero, the join band and the footer scrolled to RAAYDR in your pocket. There, the App Store and Google Play badges were buttons that only printed "The apps are coming soon."

## What is true now

- `lib/appLinks.ts` holds the two listings and is the only file allowed to contain a store address (`lib/app-links.test.ts` fails otherwise). Checked by Riz on 29 December at 12:05 by fetching both pages.
- The two badges in RAAYDR in your pocket are real links, each in a new tab with `rel="noopener noreferrer"`. The "coming soon" note is gone. "Desktop app coming soon" stays.
- Every other "Get the app" is `GetAppLink`: iPhone and iPad open the App Store, Android opens Google Play, and any other device scrolls to the two badges. The server and the first paint are the desktop version, so nothing mismatches on hydration. A desktop is never guessed.
- Tracking: App Store links carry `ct=raaydr_site_<placement>`, Play links carry `referrer=` with `utm_source=raaydr_site`, `utm_medium=web`, `utm_campaign=get_app` and `utm_content=<placement>`. Placements: header, menu, hero, join_band, pocket, footer.
- A `MobileApplication` JSON-LD block, site wide in the root layout, lists both store pages. It carries no rating and no count.

## Left alone, and why

- The footer has a text link, not badges, in the signed off design, so it stays a text link.
- `lib/siteConfig.ts` and `AudiencePage.tsx` say listeners stay on the waitlist until the app is in the stores. That is a product ruling, not a link, so it is raised on the board rather than changed here.
