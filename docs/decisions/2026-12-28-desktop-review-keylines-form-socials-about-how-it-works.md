# The desktop review of 28 December: keylines on every audience, audience coloured join pills, LinkedIn, a rewritten About, and a How it works that switches by audience (row 9558)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft, no merge). **Author:** `claude-deuce`.
**Source:** board row 9558 (Riz, from Ric's dictated desktop review at 13:34). Signed off and untouched: the home opening on desktop, the Blog (called Blog), "Follow the build" in the footer.

## What was decided, item by item

1. **Keylines on every audience.** The thin keyline Ric liked on the tastemaker figure now goes on every figure in the home Who it's for panels and in the menu, each in its own audience colour, at the same weight. It is one rule that reads each panel's and each card's own `--c`, so the colour cannot drift from the audience (`site-v2.css`).
2. **Menu: producers is the man in the cap.** Cut from `film/producers-poster.webp` (already an alpha cut out, 432 by 768) to `img/s14cap.webp`, padded to the pool's portrait shape. Songwriters keeps s14. The home panel for producers and songwriters is unchanged, because Ric named only the menu.
3. **Join form audience pills.** Each pill takes its audience's colour from `WHO_PANELS`. Rest, hover (a third of the colour fills in, the edge goes solid, a 1px lift), focus visible (a ring in the colour), pressed, selected (solid colour that holds). The dark theme used to turn a selected pill white; that override is gone, so the colour holds there too.
4. **Apply spacing.** Two places. In the join form the line above "Apply to join" (Songwriter or Producer, Tastemaker) had no gap to the button, and a 75 percent opacity on the whole block was dimming the button as well: 18px now (the form's own row gap) and only the words are quieter. On the producers, songwriters and tastemakers pages the note under "Apply now" was 14px away: 28px now.
5. **Socials.** Threads was already in the header, footer and Contact page (row 5348). LinkedIn (`company/135967092`, the id read from Schedchie) is added to the same list in `lib/socials.ts`, so all three get it; both are also in the structured data `sameAs`, and in "Follow the build" on About. The LinkedIn mark is the Simple Icons one, copied from `simple-icons@13.0.0`, the last version that ships it.
6. **About, the words.** The page was pre-launch landing text with the split and the maths drawn beside the title. The slip card is removed and its place is taken by the four groups RAAYDR is for (the home page's four, in colour, keylined, each linking to its page). The callout is now "Why we built RAAYDR." and the passage says RAAYDR is live. The Day One paragraph is kept word for word. No percentages or money figures other than that paragraph's, no dashes, no "not this, it is that" turns. **These words go to Riz before Ric sees them.**
7. **How it works.**
   a. Who does what is an audience switcher in the home page's language: four pills in the audience colours, picking one floods the stage in that colour with the audience's keylined silhouette, and its three steps run left to right as one numbered line with large titles. Listeners first. On a phone the pills scroll sideways and the steps stack. Every link out to the audience pages stays.
   b. Listeners step 1 is "Find your sound". c. Artists step 2 is "Know your fans". **Artists step 1 is left as it was**, waiting on Ric's decision about artists applying.
   d. The three cards (55, 10, 35) are replaced by the live site's "who gets what" (tax, publishing royalties and card fees come off, then what is left splits between artists, tastemakers as their own ring fenced share and RAAYDR), which already existed as `ListenerReceipt` for the listeners page. It now takes an eyebrow and a lead so one component serves both. Under it, a words only block on what RAAYDR's share pays for: the pound a month for every paying listener an artist or tastemaker brings in, marketing, and running and building the platform. No percentages for those (none are locked). "What that looks like" and the splits example stay.

## Options rejected

- **Redrawing the receipt for How it works.** The listeners page already carries a v2 port of the live section. A second drawing would drift from it. One component, two pages.
- **Hard coding the pill colours in the form.** Four hex values typed a second time. They are read from `WHO_PANELS`.
- **Showing only the selected panel's markup in the switcher.** All four stay in the page with `hidden` on three, so the words and every link out are in the markup for anyone reading without script and for search.
- **Hiding the About head's right column on small screens**, as the old slip was. A two by two of the four groups fits at 390 and gives the visitor the way to their own page.
- **Typing "55%" style figures into the transparency block.** None is locked for marketing or running costs; the block is words only. The only figure on it is the referral pound, read from `REFERRAL_REWARD`.

## Evidence

Checked on a local production build (`next build` then `next start`) at 1440 and 390: the menu, the home panels, the join form with every state, the apply pages, the header and footer icons, the About head and Follow the build, and every How it works section. `vitest`: 463 tests pass, 17 of them new in `components/site-v2/row9558.test.tsx`. `npm run lint`: 0 errors, 11 warnings on the branch against 0 errors and 8 warnings on `main`; the three extra warnings are in `ArtistBackdrop.tsx` and `docs/decisions/assets/2026-12-28-9514/dock-check.js`, from earlier work on this PR, and none is in a file changed for this row. Not seen on a real device, and not yet looked at by Riz signed in, which Ric's 4 November rule requires before anything reaches him.
