# Site v2 step 4: the lower home page, the plain black Join block on the audience pages, and every link goes somewhere real

- **Date:** 22 December 2026
- **Decided by:** `claude-deuce` under board rows 8835 and 8838 (Riz, with Ric's 19:39 and 19:45 messages)
- **Related:** board rows 8828, 8812 (Codey, money rounds down), 8724 (player phone Look A), branch `deuce/site-v2`, draft pull request 126, `deuce/site-v2-audience` (pull request 128, now merged into this branch), `2026-12-22-site-v2-step-3-who-its-for-is-four-panels-and-the-audience-routes-get-their-own-chrome.md`
- **Status:** DECIDED for step 4. Riz's signed in check is still owed.

## The decision

1. **One branch, one preview.** `deuce/site-v2-audience` is merged into `deuce/site-v2` (no
   conflict). Pull request 128's content is all here; it can close once Riz says so.
2. **The Join block on the five audience pages is plain black with only the moving dots** (Ric,
   19:45). The light engine is not hidden, it is removed from those pages: it only ever drew the glow
   behind the block, so the canvas, the `createEngine` import and the light state are gone, and a
   small `requestAnimationFrame` loop in `AudienceV2` now only moves the dots. `#join` has
   `background: #000`. Headline, copy and form are untouched. Measured on the production build at
   1440 and 390 on all five pages: `#join` computed background `rgb(0, 0, 0)`, no `#li` canvas, the
   dots canvas present.
3. **The rest of the home page, in prototype order** after Who it's for and the second marquee:
   calculator, RAAYDR in your pocket, the receipt, Day One, the Join now band, the FAQ and the new
   footer, plus the "What artists earn" pill and the attention clock chip. The home page root also
   carries the audience page class (`sv2a`) so the Day One block, FAQ and footer are the same
   component and the same CSS as the audience pages, not a copy.
4. **Every figure comes from `lib/raaydrRates.ts`.** `lib/siteHomeFigures.ts` is the only file that
   turns rates into calculator output. Money rounds down (`floorToPence`, Codey row 8812), levels are
   10, 30 and 60 (`SITE_ATTENTION_*`). The RAAYDR side is a whole pound floored. The Elsewhere side is
   modelled (16 plays per fan, £0.003 a play from `SPOTIFY`) and rounded to the nearest pound, and the
   note under the calculator says it is modelled, not measured. Day One wording is £6.99 held for as
   long as you stay subscribed, then £9.99, from the same file.
5. **The attention tally is a small store, not React state.** `lib/attentionTally.ts` adds time to the
   section the reader is in on each frame (idle after 30 seconds, receipt, Day One and footer do not
   count), and the receipt reads it with `useSyncExternalStore`. Nothing is saved or sent, and the
   receipt says so.
6. **Links.** Everything that goes to a part of the home page carries `data-to`, and the home page
   handles it in the capture phase so there is one scroll, not Next's jump plus ours. From an audience
   page the same links go to `/#how3`, `/#who`, `/#appb`, `/#money`, `/#join`. "Pricing", "The numbers"
   and "See the price" go to `/#join`; audience links go to the five routes; "Posts" to `/pulse`;
   "Help" to `/help`; "Log in" to the platform login. "Inside RAAYDR" stays out, as does anything
   whose page does not exist. The full crawl (label, target, status) is in the REPORT row.
7. **The old footer stands down on `/` as well** (`AudienceGate` now returns nothing on `/` and the
   five routes), because the home page ends with its own footer.
8. **The store buttons are placeholders.** `main` has no store links, so the two buttons show "The
   apps are coming soon. For now you can open RAAYDR in your browser." The prototype's wording was
   "The store links go here once the apps are live", which is a note to a builder, not to a reader.
9. **The Discover phone banner is a swappable image** (`DISCOVER_SCREENSHOT` in `Pocket.tsx`); the
   player phone draws Look A with a sample curve. The phone images are file swaps.

## Why

Ric hit a 404 and said the nav should have the correct links, and that the rest of the home page was
still to build. Doing the links as one crawl of the production build, rather than by reading the
code, is what finds a link that points at a page that is not there.

## What was left out, and why

- **No coloured light behind the Day One block on `/`.** Ric named only the five audience pages. The
  home page's own Day One block keeps the light field. Raised to Riz as a question.
- **Footer colour.** The footer is `#0b0a10` and the Join block is `#000`, so there is a visible
  seam on the audience pages. Not changed; raised to Riz.

## What would reverse it

If Ric wants the home page's Day One block plain black too, the home join loses its light state and
the canvas, the same change as item 2. If the apps launch, the placeholders become real store links.
