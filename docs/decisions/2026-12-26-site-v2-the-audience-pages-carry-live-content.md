# Site v2: the audience pages carry the content live had, each in an interactive form

**Date:** 26 December 2026. **Board:** row 9237 (Riz, Ric 12:24: "the new audience pages must carry the same level of content as live; we worked hard on it, so reuse or remix as much as we can, and find nice interactive ways to get it all in"). **Branch:** `deuce/site-v2`, PR #126, not merged.

Method (Riz, row 9237): the text of every section on live raaydr.com against a local build of `deuce/site-v2`, 1440. Words already on v2 in another form count as kept. This record grows one page at a time; each page's section is below.

**Rules for all of it:** words reused from live, not rewritten, unless they name a rival service (site v2 rule). Every figure from `lib/raaydrRates.ts`, `lib/referralCalculator.ts` or production, never typed. Real artwork only. Server markup is the finished state, so a visitor without script, or with reduced motion, reads every line and every figure; script only adds the movement.

## /artists (first push, row 9237)

Live has 12 sections and v2 had 7. Added, in page order after the earnings calculator and Details (Ric's 12:20 order, row 9235, is unchanged):

| live section | v2 now |
| --- | --- |
| "You didn't sign up to be a content creator." | `#beat`: a pinned type moment. "Post more. Dance more. Do TikTok. Do Instagram." are struck through as you scroll, then "Everything except make music. Because making music stopped paying." and "RAAYDR pays for the music. Not the marketing." lands. Reduced motion and no script: the plain finished page. |
| 01 No label required, 02 Splits built in, 03 Traceable, monthly | three more Details rows, live's words unchanged |
| Referral calculator (slider, £/$/€) | the worked example's card on the artist page is now the live slider (`ReferralCard`), reading `lib/referralCalculator.ts`: 0 to 1,000 slider, a number box that does not stop at 1,000, three currencies, the monthly and yearly figure and the rule line. The other four pages keep the static card. |
| Some things we'll put in writing | `#pledges` (the id the home page deep links to): all four pledges from `lib/pledges.ts` as cards that stamp "In writing" in one by one |
| Streams are not what pays | `#proof`: a toggle "plays a song once / plays it 1,000 times"; the plays figure changes and the fan's worth stays the same number (`PER_FAN.artist.standard`, a fan who plays nothing but you) |
| RAAYDR+ | `#plus`: live's paragraph (cohort from `FOUNDING_COHORTS`, price from `PRICING.plus`), the "Coming soon: live studio drop-ins" note with its pulsing dot, and a preview card of fans by city |

**Not done on this page, on purpose:** "Your most loyal fans deserve more than a stream count" (covered by the Front Row lines already on the page, Riz said keep as is), and the earnings calculator ("Do the maths"), which row 9235 shipped. Live's marquee words ("You cannot buy / Attention pays / Streams here") are left out: v2 has its own marquee and Riz did not list them.

**Decisions made without asking (row 9237 says to):**
- The type moment sits after Details, not before the calculator, because Ric fixed the order up to Details on row 9235.
- The RAAYDR+ preview's cities and fan counts are examples, and the card says so ("Preview, example numbers"). The money on each row is computed from the rates file; no person, name or real audience is shown, per the standing rule that no surface implies an audience that does not exist.
- The Details list also gained "Traceable, monthly" (live point 03), which the audit marked as partly kept; it is one more row of live's own words.

## /for-listeners (second push, row 9237)

Live has 8 sections and v2 had 6. The one missing was "Do the maths: where your £9.99 goes". Added as `#maths` (`ListenerReceipt`), after What changes and before the join block:

- A receipt that fills in line by line as it comes into view: your subscription, then **step 1** "Tax, publishing royalties and card fees come off first" and what is left to share, then **step 2** "What is left splits three ways" as a bar of three slices. Each slice can be tapped for its own line.
- The £6.99 (first 100) and £9.99 (standard) tiers toggle, using `PRICING_TIERS` and `TIER_LABEL` from `lib/calculator.ts`, so the heading and every figure move with the choice.
- **Figures, none typed:** the price from `PRICING`, what is left to share from `DISTRIBUTABLE` (the waterfall's own output), the costs as the difference, the artists' and tastemakers' pounds from `PER_FAN`, the shares from `SPLIT`. Live's words are kept: both step labels, the three names, "up to 10%", the footnote and "Every month you will see exactly which artists and tastemakers your money went to. By name."
- **RAAYDR's slice shows its share only (35%), never a pound figure.** The artists' and tastemakers' pennies are floored in their favour, so a third pound figure would not add up to what is left, and a receipt that does not add up is worse than one that shows a share.
- Live shows percentages only in this section. The pounds are new, asked for on row 9237. If Riz would rather the receipt showed percentages only, the three pound lines are one prop each.
- The other two live sections (01 to 03, What loyalty gets you) were already remixed into What changes and the hero card, as the audit said; unchanged.

Evidence: `audience/audienceListenerExtras.test.tsx` (5 tests) pins the order, the standard price in the heading, live's labels, that costs plus what is left equals the price, the artists' £ figure from `PER_FAN`, no rival name and that the receipt is on no other page. Chromium at 1440 and 390: no overflow, no page errors, the receipt in the captures.

## /tastemakers (third push, row 9237)

Live has 8 sections and v2 had 7. Added, in this order after "Three things you do" and before the worked example:

- **`#tp`, a short row under Three things you do:** live's three numbered points, "A ringfenced fund.", "Reputation that compounds." and "Real influence.", in live's words, under live's line "Not follower counts. Not industry connections. Ears." Three columns from 761px, one under it.
- **`#nobuy`:** "No one can buy their way onto your list." as one bold line whose words come in one at a time, then live's body ("Every pick public, every track record visible. Your name means something here.") and its bold note.
- **`#seats` (after the worked example):** "100 Day One tastemaker places." with a grid of a hundred seats that fill as the section scrolls into view, a live count under them, and live's lines "Every seat we add divides the same fund, so we are not adding many." and "Nothing comes back to us." Ten seats across at every width, so a hundred is always a square you can count.

**The seat count is a cap, read from production, and the number is not the site's `FOUNDING_COHORTS.tastemakers`.** Production's `founding_cohorts` row for `tastemaker` read `cap = 100` on 26 December (and `claimed` is not shown: a static page cannot know it, and a counter of how many have joined would imply an audience). The platform's `packages/rates` says 100 as well. The site's own `lib/raaydrRates.ts` still says `FOUNDING_COHORTS.tastemakers: 25`, which is the old RAAYDR+ cohort Ric removed from this page on row 5347, and `lib/waitlistOffers.ts` still reads it for the Tastemaker line ("The first 25 tastemakers get RAAYDR+ free forever"). Neither was touched here; it is raised on the board. The page's number is `TASTEMAKER_DAY_ONE_PLACES` in `lib/siteAudienceFigures.ts` with its source written beside it.

**Not added:** live's "And what a referral is worth." (a referral calculator under the tastemaker calculator). It was not in the row 9237 table, and its footnote makes a claim about tastemaker referral links that depends on work_items 403. Raised, not built.

Evidence: `audience/audienceTastemakerExtras.test.tsx` (5 tests): the section order, live's three points and their line, the bold line and its body, exactly one seat per place and the count from the figures file, no rival name and none of it on the other pages. Chromium at 1440 and 390: no overflow, no page errors; the count reaches 100 of 100 once the whole section is on screen.

## /producers and /songwriters (fourth push, row 9237)

Live has 8 sections and v2 had 7. One component serves both pages, so both changed together. Added or changed, with live's words (`app/producers-songwriters/page.tsx` and `components/sections/SplitCalculator.tsx` on origin/main):

- **"Your cut" is now live's calculator (`CutCard` in `ProducerExtras.tsx`, inside `#ex`).** A Producer / Songwriter toggle (it starts on the role of the page and changes the label only, as on live), the "People who have this song on repeat" log slider (`sliderToFans`, 10 to 100,000 people, starts at 1,000) and "Your split on this song" (0 to 100%). The maths is live's: people times `ATTENTION_DEFAULT` (20%) times `PER_FAN.artist.standard`, then the split. The three figures glide to their new value and land at once under reduced motion. The helper line and footnote are live's, with one change: "per-song" is "for one song", because the copy rule has no dashes.
- **The split starts at 25%, not live's 30%.** 25% is `SPLIT_EXAMPLE.sharePct`, the figure in the worked example's words beside the card, so the page agrees with itself. The card says "Try your own numbers" above the toggle, because the words beside it still quote the £400 song and the card opens on the 1,000 people default.
- **`#owed`, "We tell you when you're owed something." (new, before the worked example).** Live's body in live's words, and a notification card: "You've been credited on Papa Said. It's earning.", with the real cover, the title and the artist, slides in as the card scrolls into view. "Show me another" slides the next one in on top and pushes the others down (three show at once, six tracks in the cycle). The card is labelled "Example" and promises no amount.
- **RAAYDR+ (`#plus`, new, after the worked example).** Live's three paragraphs and its "Coming soon: claim your credit" box in live's words. The cohort is `FOUNDING_COHORTS.producersAndSongwriters` and the price is `PRICING.plus`. Beside it, the same preview card pattern as the artists' one: "Your catalogue", five tracks with a cover, the artist and a split, the bar showing the split against the largest, and a line at the bottom for the tapped one ("Your split on GRATEFUL, as the producer: 20%").

**The tracks are real; the splits are examples.** The six tracks come from the published 22 in `public/covers/covers.json`, copied as written there; the test reads the manifest and the folder and fails if any title, artist or file is not in both. The splits (30, 25, 20, 15, 10) are invented for the preview and the card says "Preview, example splits". No money figure is shown beside them. Putting an invented split next to a real artist's track is a call for Riz (raised on the board); a one line change in `CATALOGUE` swaps it.

**Not added:** live's four numbered points ("Credit is infrastructure.", "Paid at the source.", "Found by your work.", "See exactly who's playing your work.") and the pledge note ("The same promises cover your work..."). They were not in the row 9237 table. Raised, not built.

Evidence: `audience/audienceProducerExtras.test.tsx` (27 tests, run for both pages): the section order, two sliders and the toggle with live's words, the default figure worked from the rates file, the notification text and its real cover, the RAAYDR+ cohort and price, no rival name, no dash in what was added, every track present in the manifest and on disk, none of it on the other pages. Chromium at 1440 and 390: no overflow, no page errors; toggling to Songwriter changes the label, the split at 50% gives £356 a month, the fewest-to-most slider reaches £35,600 a month, "Show me another" puts Believe Me on top with three still showing, and a catalogue row changes the line under it. `audienceArtistExtras.test.tsx` now allows `#plus` on these two pages.

## Evidence (artists)

- `audience/audienceArtistExtras.test.tsx` (8 tests) pins live's lines, the three new Details terms, the referral slider and its three currencies, all four pledges under `#pledges`, the proof's figure from the rates file, the RAAYDR+ price and cohort, no rival name in anything this row added, and that none of it is on the other four pages. `audienceCalculator.test.tsx` now pins the new section order.
- Local production build, Chromium: the proof toggle changes plays 1 to 1,000 and the worth stays £3.56; the referral box at 2,500 with € gives €2,500 a month; no page errors; no horizontal overflow at 1440 or 390.
- Captures at 1440 and 390 on a `captures/` branch named on the board row.
- `npm run lint` 0 errors, 8 warnings (the branch's count before this change was the same). `npm run test` all pass. `npm run build` passes.

## Not checked

A real GPU browser and a real phone (headless Chromium only).
