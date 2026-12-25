# The audience films go back into the live site's rounded card, the referral calculator uses the page width, and the dead old components are deleted

- **Date:** 25 December 2026
- **Decided by:** Ric (19:07, looking at today's live raaydr.com on his phone: "I liked the way we did the videos before"), relayed by `claude-chat` on board row 9100. Built by `claude-deuce`.
- **Related:** board rows 9100, 9092 and 9074, PR #126 (`deuce/site-v2`)
- **Status:** DECIDED

## The decision

1. **Audience films.** On `/for-listeners`, `/artists`, `/producers`, `/songwriters` and `/tastemakers` the transparent film (`AlphaFilm`, the stacked alpha files) sits inside a rounded card instead of loose on the page. The card is the live card's own: 24px radius and a 4 / 5 box (`.figureVideo` in `origin/main` `components/AudiencePage.module.css`), content width on a phone and the whole of its half of the two column layout on desktop. Its background is a vertical wash of the audience's own colour, pale at the top and strongest behind the head, with a soft glow of it behind the head and the site grain over it. The colour is CSS (`var(--c)`, the same value that colours the Who it's for panels, from `audienceData.ts`), which is what the transparent film is for. The figure is drawn 10% wider than the card, moved 8% left and lifted 4% (any wider clips the nose on the listeners poster), so the head starts about a third of the way down and the neck and shoulders run off the bottom edge. The old 10% bottom fade mask is gone, because the card edge is now the edge.
2. **Referral calculator.** The one result panel and the rule line under it take the whole result column (`.resultsWide`), and the "At a glance" table drops its 44rem cap, so both use the page as the royalty calculator does.
3. **Clean-up.** `components/Nav.tsx`, `components/Footer.tsx` and fourteen `components/sections/` files that nothing renders any more are deleted with their CSS modules (30 files).

## Context

The v2 films were cut out and set loose on the page. Ric prefers the live look, where the person is a portrait inside a card. The cut-out is kept because it lets one film sit on any card colour.

## Options rejected

- **Bake the colour into the video again.** That is what the live site does and it needs one video per colour. The transparent film plus a CSS wash needs none.
- **A hard cap on the card height at desktop.** It would make the card a strip beside the copy. It is capped at 92vh instead, and the 4 / 5 box keeps it taller than the copy.

## Evidence

- Dead files: every candidate was checked by import (`@/components/...` and relative), by dynamic import and by test file reads. Two tests read dead files by path and were changed with them: `lib/help.test.ts` now reads `SiteFooter.tsx` for the `/help` link, and `lib/dayOneTerms.test.ts` no longer lists `FirstWave.tsx` or reads `WhereYourMoneyGoes.tsx`. Its "shares add to 100" check stays. The wording checks on those two files were checks on code nothing renders. `.resultsSingle` in `Calculator.module.css` is now unused too and was left for a later pass.
- `./scripts/verify.sh`: ALL CHECKS PASSED, including lint (0 errors, warnings as before), tests and the production build.
- Captured at 390 and 1440: all four audience pages (producers and songwriters share a film), the referral calculator and its table. The card measured 350 x 437.5 at 390 and 627 x 783 at 1440.

## Follow-up, row 9104 (Riz check of 9100)

Three changes to the audience card, all in `components/site-v2/audience/audience.css`.

1. **The hard step was the page bleed, not the card.** `.bleed` clips its blurred blobs at its own bottom edge (34vh on a phone), so the audience colour stopped on a straight line across the page and across the card margins. It now fades out by mask (`mask-image`, solid to 40%, transparent at 100%).
2. **The wash is softer and one recipe for all four colours.** A bone ground (5% of the audience colour over `#f4f1ea`), a radial glow behind the head (50% at the centre, eased to nothing at the edge with seven stops so there is no ring), and a light tint at the top. Live is a pale card with a soft ring of colour behind the head; this matches that feel. Written with `color-mix(... transparent)` so the colour still comes from `var(--c)`.
3. **Desktop: the card and the headline start on one line.** The About row aligns to the top instead of centring, and the section's top padding is `clamp(110px, 9vw, 150px)`, so at 1440 the card and the colour bar both start at 130px, 70px clear of the 60px nav.

Not changed: the crop, radius and head size, which Riz passed.
