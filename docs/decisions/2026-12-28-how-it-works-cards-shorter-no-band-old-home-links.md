# How it works: shorter photo cards, no band under the colour flood, old home links (row 9618)

**Ric, 28 December 2026 16:17, relayed by Riz on row 9618, with item 3 added by Riz on row 9629.** Follows
`2026-12-28-photo-card-tabs-scroll-lit-steps-and-the-full-sweep.md` (row 9591). PR 126.

## What changed

1. **The photo cards are shorter.** Ric: too big, mainly in height, so the cards and the coloured steps sit in view together on a
   laptop. Measured on a production build before and after:

   | width | card before | card after | cards top to bottom of the flood |
   | --- | --- | --- | --- |
   | 1440 (900 high) | 321 x 427, 3:4 | 321 x 180, 16:9 | 1032 to 784 |
   | 1920 (1080 high) | 375 x 500, 3:4 | 375 x 211, 16:9 | 1136 to 847 |
   | 390 | 132 x 176, 3:4 | 132 x 151, 7:8 | row still scrolls sideways |

   At 1440x900 the nav is 80px, so 784px leaves the cards and the whole coloured panel in one screen with 36px to spare.
   Between 861 and 1100 wide the cards are 4:3, because four 16:9 cards would be small enough to squeeze the role names. The card
   type is one step smaller (`clamp(1.05rem,1.5vw,1.5rem)`) so "Producer or songwriter" still fits in two lines. States, keys and roles
   are untouched.
2. **The black band under the colour flood is gone.** Cause: `main.hw #maths` (the receipt section, shared with `/for-listeners`)
   carried `margin-top: clamp(40px,6vw,88px)`, left over from the days when a dark section sat above it. On `/how-it-works` that
   margin showed the page's dark background between the flood and the cream section: 86px at 1440, 88 at 1920, 40 at 390. The
   margin is now 0, so the space is taken out and the flood is not padded. Measured gap from the bottom of the flood to the top of
   the next section is 0 at 1440, 1920 and 390, on all four tabs. `/for-listeners` does not use `main.hw`, so it is not touched.
3. **Old home links land somewhere** (Riz, row 9629). `/#how-it-works`, `/#manifesto` and `/#numbers` had no target on the new
   home page, so they landed at the top. Now: how it works to `#how3`, manifesto to `#blurb`, numbers to `#money`. The map is
   `components/site-v2/legacyHash.ts`, read on first load (so the opening is skipped, as for any hash) and on `hashchange`.
   **`#why` does not exist on the new home**, which row 9629 named as the manifesto target. The nearest section that says why is
   "Who we are" (`#blurb`), "Music streaming where your money follows your ears." Say if the manifesto should go elsewhere.

## Checked

Chromium against a local production build of this commit at 1440x900, 1920x1080 and 390x844. Each old anchor scrolls to exactly
the same position as its new anchor on the home page, at 1440 and 390. No horizontal overflow on `/how-it-works` at any of the
three. Not checked: the Vercel preview itself (behind Vercel Authentication), touch hover. Captures are in
`docs/decisions/assets/2026-12-28-9618/`.
