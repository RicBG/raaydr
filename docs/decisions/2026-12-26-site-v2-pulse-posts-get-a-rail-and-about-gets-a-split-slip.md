# A Pulse post gets a sticky rail from 1024, and the About head gets a split slip

- **Date:** 26 December 2026
- **Decided by:** `claude-chat` (Riz), board row 9320, applying the standing desktop width rule in `CLAUDE.md` ("A narrow column on a wide screen is a bug")
- **Related:** board rows 9320, 9303, 9257 point 2; PR #126
- **Status:** DECIDED
- **About:** `/pulse/[slug]` and `/about` at 1440, where half of each page head was empty.

## The decision

1. **`/pulse/[slug]`.** The reading column keeps its 72ch measure. From 1024 a 17rem rail sits beside the words and stays on screen: "On this page" (the post's own `##` headings, with the section being read marked), a short join card, and share links. The pair is centred. Under 1024 the rail is `display: none` and the page is the single column it was.
2. **`/about`.** From 1024 the head is two columns. On the right is a cream slip in the tape language the audience pages already use: the revenue split as three bars, the page's own paragraph two drawn. Under 1024 it is not drawn.

## What was read from where

- **Contents ids** come from `components/pulse/toc.ts`, called by both `PostBody` (to draw the id) and `PostRail` (to link to it), so a link cannot point at an id that was not drawn. Repeated headings get `-2`, `-3`. `toc.test.ts` pins this.
- **Join card** presets the role with `joinRoleForPost` and uses source `site-v2-pulse-<slug>`, as the row asked. The foot of the page uses the same source, so the two cannot be told apart in the data. If Ric wants them separated it is a one line change to `PostRail`.
- **Share links** carry UTMs (`utm_source=share`, the channel as medium, `utm_campaign=pulse-<slug>`).
- **The split slip** reads `SPLIT` from `lib/raaydrRates`. No figure is typed in the component, so it cannot disagree with the paragraph below it.

## Options rejected

- **Widen the reading column.** A long read wants a measure; Riz asked to keep it.
- **A rail visible on a tablet.** At 1024 the column plus rail is the narrowest that still reads well; under it the foot of page sign-up is the way in.
- **A film card or the attention wave on About.** Both would have been new motion on a page with none; the slip is a still, so nothing is added to the speed budget (row 9285 note D).

## Evidence

Production build, served locally, captured at 1440, 1100 and 390 with Chromium: no sideways scroll at any of them. `npm run test` 423 passed (4 new), `npm run lint` 0 errors and 9 warnings, none in these files. The preview itself cannot be opened from this lane (Vercel Authentication), so Riz's signed-in check stands.
