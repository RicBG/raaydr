# Inside RAAYDR is reworked to RAAYDR's own set pieces, not a generic look

**Row 9683, 28 December 2026, `claude-deuce`. PR 133, draft, base `deuce/site-v2`.**

## What Ric said

On the 9671 preview: *"it's got good bones. The problem is it's not taking on like front row... that mechanism of it going through those different silhouettes people... we just got to make sure the design is locked into Radar's DNA and not just like typical stuff that you might default to."*

## What was wrong

The ten drawings on `/inside` were one small icon style, drawn once for all ten: a gradient wash, a few rounded shapes, a label. It was the typical default look, and none of it moved the way the home page's own scenes do.

## What was decided

The structure stays: `/inside` hub, a tile opens its feature in place, the audience filter, ten components, the homepage mosaic linking to `/inside`. Only the look and motion of each component changed, and every one is now a set piece the site or the prototype already has.

| feature | built from | source |
| --- | --- | --- |
| Front Row | the crowd of signed off silhouettes walking through to the card, the prototype's own camera maths | prototype `main.js`, `FrontRowCrowd.tsx` |
| Attention engine | the attention clock and the cream till receipt | home page `#rc`, `AttentionReceipt.tsx` |
| Wild Card | the blue page, shaking lettering, dealt hand and "How wild?" slider | prototype, `WildCardHand.tsx` |
| Signal, Fan Wall | the three "RAAYDR in your pocket" phones, the feature's own phone in front | prototype, `PocketPhones.tsx` |
| Must hear and Cosign | the platform's signed off note and signature, path data unchanged, in `marks.tsx` | platform `RaaydrIcon.tsx`, rows 6082, 6084, 6101 |
| Splits, Day One, RAAYDR+, Bring people in | **no signed off piece exists.** Built from the prototype's cover stack and round Must hear stamp, split rows and "Paid this month" tag, the two real cassettes, the till paper, and the Front Row silhouettes | `SetPieces.tsx` |

The last row is a design call by `claude-deuce`, not a signed off drawing. It is listed on the REPORT row so it can be judged separately, and each is one file's worth of change to redo.

## Rules kept

- **Phones:** no WebGL and no canvas anywhere in the ten. Loops are `requestAnimationFrame` or CSS keyframes, cancelled on unmount, paused when off screen or hidden. A tile (`still`) and `prefers-reduced-motion` draw one finished frame.
- **Size:** every drawing is in container units (`cqmin`, `cqw`, `cqh`), so a tile, a stage, a page and a drop are the same drawing.
- **No new card style, no icon grid, no gradient wash** on the five hand built pieces: flat grounds with the site's grain.
- **No number is invented.** The receipt figures add up (72 + 34 + 20 + 12 seconds is 2:18; 52 + 25 + 14 + 9 is 100 per cent) and are labelled as an example. The reward is read from `lib/raaydrRates.ts`. Split bars carry no figures. The city bars on RAAYDR+ carry no figures.

## Open

- The receipt's sample figures are a call for Riz.
- The tile still of Must hear is small by nature (short wide tile); it is drawn 1.3 times larger in a tile than on a stage.
- Captures are in `assets/2026-12-28-9683/`.
