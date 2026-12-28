# Photo card tabs, scroll lit steps and the full site sweep (row 9591)

**Ric, 28 December 2026 15:36, on the PR 126 preview, relayed by Riz on row 9591.** Follows
`2026-12-28-how-it-works-round-3-tiles-receipt-artists-sign-up-dock.md` (row 9576). Row 9591
replaces item 1 of 9576 for How it works only.

## What changed

1. **How it works, "Who does what" tabs are photo cards** (items 1 to 5). Four portrait 3:4
   cards across on desktop, each with an "I'm a" or "I'm an" line and the role bottom left.
   On a phone the four sit in a sideways snapping row of 132px cards, the first at the page
   margin. States: rest is black and white and dimmed; hover brightens with a hint of the
   audience colour; selected is full colour with a thin audience colour edge, a light wash
   and an 8px lift; focus visible is a 3px ring in the audience colour. No dots, no pill
   outlines. The switch mechanism is untouched. The silhouette is gone from the flood
   panel, so the steps use the room.
2. **Tastemakers "Must hear" stamp** uses the signed off option P icon (note with sparkles)
   instead of the radar mark. The path data is copied from `MUST_HEAR_PATHS` in
   `raaydr-platform` so the two cannot drift by eye.
3. **"The three steps" are scroll driven on every audience page** (item 7). The number fills,
   an underline draws in the audience colour, the text brightens, steps above stay lit,
   steps below wait. Without script, or under reduced motion, the finished markup is already
   lit, so nothing waits for a script that may not run.
4. **Listeners copy** (item 8). The heading is "What you get on RAAYDR." and "Try it first"
   is gone. Searched all five audience pages, How it works and the home page for any other
   "switch": none left in shown copy. The only matches in `components` and `app` are code comments (the words "switcher" and "switches" in file headers), a JavaScript `switch` statement in `AudienceV2.tsx`, and a comment in `liveUrls.test.ts`.
5. **"Be a Day One" call to action** sits in a solid black box, heading and line inside,
   with the moving dots running round it (item 9).
6. **Divider lines** between the steps on listeners, tastemakers, producers and songwriters,
   as already drawn on the artists page (item 10): 1px at 22% white.
7. **Calculator money figures** are a solid fill in the audience colour, no gradient (item 11).
8. **Tastemakers "100 Day One places"** is a small looping fill animation: no count, names or
   faces. Reduced motion shows the static grid (item 12).
9. **The two tools pages are in the v2 style** (item 13): `PageHero`, the dark page scope,
   the calculators on a solid audience colour section, FAQ, join block and a "Keep reading"
   list. Logic and figures are unchanged and still read from `lib/raaydrRates.ts`. The
   royalty calculator is still the only page that names other streaming services; no logos.
   **Found on the way:** the referral page's own title and lead were invisible, because the
   `body:has(.sv2a:not(.sv2p)) header` rule hid them. `ReferralBlock` now carries `sv2p`.
10. **Legal switcher** (item 15). `LegalDocument` shows a switcher under the page title
    listing Terms of service, Website terms, Privacy policy and Cookie policy, the current
    one marked with `aria-current="page"` and a violet underline. Hover, active and focus
    visible are drawn.

## The one thing NOT done as asked, and why

**Item 15 asks for the normal header and footer on every legal page. `/terms` and `/privacy`
keep the bare wordmark header and legal footer.** Row 7729 (Riz, 10 December) requires those
two pages to carry a header with no links out, because the iOS app opens exactly
`${siteOrigin}/terms` and `/privacy` in its in app browser, and an App Review reviewer must
never be two taps from prices or a sign in. `/website-terms` and `/cookies` already had the
full v2 header and footer. The switcher on `/terms` and `/privacy` only links to the other
legal pages, so it is safe under 7729.

**Proposed way to satisfy both** (a question for Riz, and a Donny lane change plus mine): the
app opens the pages with a marker such as `?app=1`, and `ChromeGate` shows the legal only
chrome only when the marker is present. Until Riz rules, nothing here changes `lib/legalChrome.ts`.

## Two readings I chose (flagged on the board)

- **"The three steps"** is the numbered `#fx` list ("what you get" or "what you do") on all
  five audience pages. Tastemakers calls its list "Three things you do". The artists page
  gained `// 01` numbers so the five match.
- **"The dots"** are the existing moving dot field, not a new orbiting dot.

## Item 14: the full sweep

**Method.** Built with `next build` then `next start` on port 3111, driven by Chromium with
`--no-proxy-server`, at 1440 and 390. The Vercel preview is behind Vercel Authentication and
cannot be opened from this lane, so this is the same commit on a local production build.
The list is today's live sitemap (29 URLs, https://raaydr.com/sitemap.xml), the live header,
footer and home links, the new routes, and the tracking paths. Every page was opened at both
widths and screenshotted. Every page returned the status shown with **no horizontal overflow
at 390**. The only failed resources were `/_vercel/insights` and `/_vercel/speed-insights`,
which exist only on Vercel.

**Result: no page is OLD STYLE INSIDE NEW NAV.** Every URL below is NEW STYLE, a REDIRECT or
an intended 404. Nothing needed restyling beyond the tools pages and the legal switcher
already listed above.

"Header" is yes where the v2 `#nav` is present and bare where the row 7729 wordmark header is.

| URL | status | v2 header | overflow at 390 | verdict |
| --- | --- | --- | --- | --- |
| `/` | 200 | yes | none | NEW STYLE |
| `/about` | 200 | yes | none | NEW STYLE |
| `/artists` | 200 | yes | none | NEW STYLE |
| `/cookies` | 200 | yes | none | NEW STYLE |
| `/for-listeners` | 200 | yes | none | NEW STYLE |
| `/help` | 200 | yes | none | NEW STYLE |
| `/privacy` | 200 | bare | none | NEW STYLE content, bare wordmark header by row 7729 (see caveat) |
| `/producers-songwriters` | 200 | yes | none | REDIRECT (308 to /producers, new style) |
| `/pulse` | 200 | yes | none | NEW STYLE |
| `/pulse/best-spotify-alternatives-independent-artists` | 200 | yes | none | NEW STYLE |
| `/pulse/can-you-buy-spotify-streams` | 200 | yes | none | NEW STYLE |
| `/pulse/does-ai-music-affect-streaming-royalties` | 200 | yes | none | NEW STYLE |
| `/pulse/how-many-streams-for-1000-a-month` | 200 | yes | none | NEW STYLE |
| `/pulse/how-much-does-apple-music-pay-per-stream-uk` | 200 | yes | none | NEW STYLE |
| `/pulse/how-much-does-spotify-pay-per-stream` | 200 | yes | none | NEW STYLE |
| `/pulse/how-producers-and-songwriters-get-paid` | 200 | yes | none | NEW STYLE |
| `/pulse/prs-vs-ppl-uk-royalties` | 200 | yes | none | NEW STYLE |
| `/pulse/split-sheet-template` | 200 | yes | none | NEW STYLE |
| `/pulse/spotify-1000-stream-rule` | 200 | yes | none | NEW STYLE |
| `/pulse/spotify-wrapped-who-did-your-subscription-pay` | 200 | yes | none | NEW STYLE |
| `/pulse/streaming-royalty-calculator-uk` | 200 | yes | none | NEW STYLE |
| `/pulse/what-is-attention-based-streaming-payment` | 200 | yes | none | NEW STYLE |
| `/pulse/what-is-raaydr` | 200 | yes | none | NEW STYLE |
| `/pulse/where-your-9-99-actually-goes` | 200 | yes | none | NEW STYLE |
| `/tastemakers` | 200 | yes | none | NEW STYLE |
| `/terms` | 200 | bare | none | NEW STYLE content, bare wordmark header by row 7729 (see caveat) |
| `/tools/referral-calculator` | 200 | yes | none | NEW STYLE |
| `/tools/streaming-royalty-calculator` | 200 | yes | none | NEW STYLE |
| `/website-terms` | 200 | yes | none | NEW STYLE |
| `/how-it-works` | 200 | yes | none | NEW STYLE |
| `/contact` | 200 | yes | none | NEW STYLE |
| `/producers` | 200 | yes | none | NEW STYLE |
| `/songwriters` | 200 | yes | none | NEW STYLE |
| `/tools` | 404 | yes | none | MISSING (404 on live too, no index page; the tools are linked from Help, Pulse and each other) |
| `/ig` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/tt` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/li` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/th` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/fb` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/dm` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/em` | 200 | yes | none | NEW STYLE (home served at the tracking path, noindex, canonical https://raaydr.com; not a redirect) |
| `/does-not-exist` | 404 | yes | none | MISSING (404, intended) |

### Live against the preview

| difference | detail |
| --- | --- |
| New routes, 404 on live | `/contact`, `/how-it-works`, `/producers`, `/songwriters` |
| Redirect | `/producers-songwriters` (live page) is `308` to `/producers` |
| `/tools` | 404 on live and on the preview. No regression. Not built, because no row asks for an index page |
| Live anchors with no home equivalent | `/#how-it-works`, `/#manifesto`, `/#numbers`. They land at the top of the new home, which is not a break, but they do not scroll anywhere. The new home has `#how3`, `#who`, `#appb`, `#money`, `#join`. Only `#join` is shared |
| External links | `https://app.raaydr.com/login` and the social links are unchanged and not opened |

**Form breaks (row 9349) are not covered by this sweep.** It looked at layout, header,
overflow and status only. Riz ticks the forms.

## Checks

- `npm run test`: 47 files, 483 tests, all pass.
- `npm run build`: passes.
- `npm run lint`: **0 errors, 11 warnings on this branch. Main (`df71962`) is 0 errors and 8
  warnings.** The three extra warnings are in `docs/decisions/assets/2026-12-28-9514/dock-check.js`
  (2) and `components/site-v2/audience/ArtistBackdrop.tsx` (1), both added earlier on this PR
  before row 9591. This work touched neither file. No new warning comes from row 9591, so it
  is no worse than main on its own changes.

## Captures

`docs/decisions/assets/2026-12-28-9591/`, each at 1440 and 390: `how-it-works`,
`listeners-steps`, `tastemakers-places`, `royalty-calculator`, `referral-calculator`, `terms`.
Seen by eye by the builder only. Per the 4 November rule none of this reaches Ric until Riz
has opened it signed in.

## Not verified

- The Vercel preview itself (authentication wall). Judged on the local production build.
- Hover on the How it works cards was checked at 1440 only, not on touch.
- The scroll lit steps and the places animation were checked mid cycle by screenshot, not as
  motion by eye.
