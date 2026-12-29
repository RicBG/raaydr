# The audience pages take the live site's proportions, and the section the film card sits on is plain bone

- **Date:** 25 December 2026
- **Decided by:** Ric (21:56, looking at the step 8 preview on his phone: "on mobile the dimensions are huge"), relayed by `claude-chat` on board row 9107. Built by `claude-deuce`.
- **Related:** board rows 9107, 9104 and 9100, PR #126 (`deuce/site-v2`)
- **Status:** DECIDED. **Reverses** part of an earlier ruling, see "The reversal" below.

## The decision

1. **Proportions.** On all five v2 audience pages (`/for-listeners`, `/artists`, `/producers`, `/songwriters`, `/tastemakers`) the hero headline and body, the About section headline and body, the film card, the gutters and the vertical spacing use the numbers the live site uses. They were measured on a build of `origin/main` (9c8b018) at 390 and 1440, and the CSS values were read from `components/AudiencePage.module.css` and `.display-section` in `app/globals.css`. The live site is a touch smaller than v2 was, and Ric reads that as more premium.
2. **Section ground.** The About section the film card sits on is plain `--bone` (`#f5f2ec`, the site's off white, the same value as live `--canvas`). No colour gradient behind it. The audience colour lives in the card's own glow and in the small accents (the colour bar). The card keeps the soft glow from row 9104.
3. **The hero's colour stops at the hero's bottom edge.** The `.bleed` layer (four blurred blobs that faded the hero colour down into the About section) is deleted from the markup and the CSS rather than hidden.

## The reversal

Ric's earlier ruling was that the audience sections carry the colour gradation. Row 9107 reverses it for the section the film card sits on: the colour is in the card and in small accents, not in the section ground. Row 9104's work on the bleed (the mask fade that removed the hard seam) is superseded, because there is no bleed any more.

## Measured, live against v2 before and after

Live is `origin/main`; "before" is `deuce/site-v2` at 0fdc3ee; "after" is this change. The numbers are the same on all five v2 pages, so `/tastemakers` is shown (the headline wraps to a different line count per page, which changes heights but not sizes).

| element | width | live | v2 before | v2 after |
| --- | --- | --- | --- | --- |
| hero headline: size / line height / tracking | 390 | 36 / 35.28 / -0.72px | 46 / 43.24 / -1.84px | 36 / 35.28 / -0.72px |
| | 1440 | 68 / 66.64 / -1.36px | 95.04 / 89.34 / -3.80px | 68 / 66.64 / -1.36px |
| hero body: size / line height | 390 | 16.8 / 26.88px (from the CSS, `.lead`) | 18 / 24.3px | 16.8 / 26.88px |
| | 1440 | 20 / 32px (from the CSS, `.lead`) | 22.32 / 30.13px | 20 / 32px |
| About headline: size / line height / tracking | 390 | 36 / 35.28 / -0.72px | 48 / 45.12 / -1.92px | 36 / 35.28 / -0.72px |
| | 1440 | 68 / 66.64 / -1.36px | 92.16 / 86.63 / -3.69px | 68 / 66.64 / -1.36px |
| About body: size / line height | 390 | 16.8 / 26.88px | 19 / 26.98px | 16.8 / 26.88px |
| | 1440 | 20 / 32px | 23.04 / 32.72px | 20 / 32px |
| About body line length | 1440 | 605px (52ch) | 553px | 621px (52ch) |
| film card: width x height | 390 | 350 x 438 | 350 x 438 | 350 x 438 |
| | 1440 | 443 x 554 | 627 x 783 | 443 x 554 |
| film card radius | both | 24px | 24px | 24px |
| gutter (left edge of the text) | 390 | 20px | 20px | 20px |
| | 1440 | 130px (1180 content width) | 49px | 130px |
| section padding, top and bottom | 390 | 40 / 40px | 90 / 70px | 40 / 40px |
| | 1440 | 80 / 80px | 129.6 / 129.6px | 80 / 80px |
| gap between card and copy | 390 | 32px | 10px | 32px |
| | 1440 | 72px | 57.6px | 72px |
| colour bar (v2 only, no live equivalent) | both | none | 72 x 6px, 34px below | 48 x 4px, 24px below (24 / 20px on a phone) |
| About section ground | both | none (page canvas) | `#edebe4` plus colour bleed | `--bone` `#f5f2ec`, no bleed |

The colour bar and the eyebrow-style details that live does not have were scaled to sit in proportion with the live numbers (the bar went from 72 x 6 to 48 x 4, about the same ratio as the headline's drop from 92 to 68).

## Options rejected

- **Keep the 49px gutter at 1440.** It would put the text 81px nearer the edge than live and make the card 627px wide, which is the "huge" Ric saw. The 130px inset is the live container (1180px content width). The hero text takes the same inset so the two blocks share a left edge. The nav still sits at the v2 gutter, so on a wide screen the nav logo is left of the text. That is flagged on the board rather than decided here.
- **Hide the bleed with `display: none`.** Dead markup and a 16 second animation would stay in the page for no reason, so it is deleted.
- **Match live's section `min-height`.** v2 had `min-height: var(--H)` on the About section, which left 186px of empty space under the card at 1440. Live has no such rule, so it is `0`.

## Evidence

- Both builds ran side by side from `next start` (live on 3001, v2 on 3002) and were measured with the same Playwright script at 390 and 1440 on all five v2 pages and the four live ones (live shares one page for producers and songwriters). After the change the v2 headline, body and card numbers equal live's on every page.
- Captures: side-by-side at 390 (live left, v2 right) and 1440 for `/tastemakers` and `/artists`, on the `captures/site-v2-step9` branch.
- `npm run lint`: 0 errors, 8 warnings, the same count as `main`. `npm run test`: 305 passed.
