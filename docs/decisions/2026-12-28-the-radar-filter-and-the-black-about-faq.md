# The Radar filter, the black About FAQ and three copy fixes (row 9573)

**Ric, 28 December 2026 14:42, reviewing `/about` on the PR 126 preview.** Follow-up to
`2026-12-28-desktop-review-keylines-form-socials-about-how-it-works.md` (row 9558) and the
three fixes Riz asked for on row 9571.

## What changed

1. **Three copy fixes (row 9571).**
   - About, "Why we built RAAYDR": the first sentence repeated the opening line almost word
     for word, so it is cut and the paragraph starts "We kept seeing the same things."
   - About: "artists can see who is listening" overpromised. It now reads "by name for the
     fans who choose to show it".
   - How it works, small print under "What that looks like": the shared note says RAAYDR is
     pre-launch. RAAYDR is live, so this page now reads "There is no measured average yet."
     The shared `MODELLED_SHARE_NOTE` in `lib/raaydrRates.ts` is NOT edited, because the
     calculators and the producers page also read it and row 9573 names How it works only.
     That page swaps the one sentence locally, and the test pins the result, so if the
     shared wording changes and the swap stops matching, the test fails rather than the
     page quietly going back to "pre-launch".
2. **About FAQ is black.** On the dark pages `main.dk` swaps `--canvas` and `--ink`, and the
   FAQ section is drawn as "ink ground, canvas type", so it came out bone with black type.
   Under `main.dk` the section now sets the two tokens back to what it was built on
   (`#15151a` ground, `#f5f2ec` type) plus a hairline on its top edge. Every state keeps the
   contrast it was checked at: brand violet on `#15151a` is 5.15:1, used for hover, focus
   visible, the open question and the plus icon. Pages that are not dark are untouched.
3. **The Radar filter.** Ric's name for the dot grain texture over the audience pills. It is
   the grain the site already uses (`/site-v2/img/grain.webp`, 180px, overlay blend, 0.5
   opacity, as `#who .pn::after`), now over:
   - the four About tiles (Listeners, Artists, Producers and songwriters, Tastemakers), and
   - the four pills of the How it works switcher.

   The grain sits on the fill only. On the tiles it is a `::before` under the silhouette
   and the name. On the pills each pill is its own stacking context and the grain is a
   `z-index: -1` layer, so the label and dot are painted above it and stay crisp.

## Decision worth knowing

An unselected How it works pill used to be a ring with no fill, which leaves nothing for an
overlay grain to sit on. It now carries a 14% tint of its own colour so the grain shows and
the pills read as the same family as the About tiles. Hover (30% tint) and selected (solid)
are unchanged apart from the grain. If Ric wants the rings back, delete the one
`.hw-pill{... background: color-mix(...)}` line and the grain then shows on hover and
selected only.

## Checked

Local `next build` and `next start`, 1440 and 390 for `/about` and `/how-it-works`: FAQ
black with the first question open, tiles and pills carry the grain, type crisp. Tests in
`components/site-v2/row9558.test.tsx`.

Not changed: Artists step 1 still waits on Ric. No merge.
