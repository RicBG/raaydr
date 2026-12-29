# Site v2: every page shows its own FAQ set from `lib/faqData.ts`, and the FAQPage JSON-LD is built from the same array

**Date:** 26 December 2026. **Board:** row 9194 (Ric, 26 Dec 10:45, relayed by Riz). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong

The live site renders a different FAQ on each page, from `lib/faqData.ts`: home 12, artists 7, producers and songwriters 6, tastemakers 5, listeners 6, about 2. Site v2 replaced all of them on the home page and the five audience pages with one list of four generic questions (`AUDIENCE_FAQ` in `audienceData.ts`), so each page lost the questions written for its own audience, and its FAQPage structured data went with them. `lib/faqData.ts` was identical on both branches; v2 simply did not read it. About and the two calculators were not affected.

## What was decided

- `AudienceEnd` takes the page's FAQ set as a prop (`faq: FaqItem[]`). The accordion keeps the v2 look (the prototype's `details` rows), first question open. The FAQPage JSON-LD is built inside the component from that same array, so the screen and the structured data cannot differ.
- Home passes `faqData.home`. The audience pages pass the set named in `AUDIENCE_FAQ_KEY` (`audienceData.ts`): listeners, artists, tastemakers each their own; **producers and songwriters both `producersSongwriters`, word for word.** If a question reads wrong on one of the two, it is Riz's to word, not ours.
- No words are typed in these components. Figures stay interpolated in `faqData.ts` from `lib/raaydrRates.ts`.
- `AUDIENCE_FAQ` (the four generic questions) is removed from `audienceData.ts`. Its text is kept below so nothing is lost, and nothing from it was merged into a page's set.
- Layout: the existing two column block (heading left, questions right). The heading is now sticky beside the list at desktop widths so twelve questions on home still read with their title, and static under 760px. Checked at 1440 and 390 on all six pages; no horizontal overflow.
- Test (`components/site-v2/audience/audienceFaq.test.tsx`): for each page the number of `<details>` in the rendered HTML and the number of questions in its FAQPage JSON-LD equal the `faqData` count, and the JSON-LD questions and answers equal `faqData` in order. Also asserts the page to set mapping and that home and the audience template pass the right set.

## The four removed questions, for Riz (not merged into any page)

| Question | Answer text | Against the page sets |
| --- | --- | --- |
| What is RAAYDR? | A music streaming platform where the artist part of your subscription goes to the artists you play, split by how long you listen. | Home already asks "What is RAAYDR?" (its own wording, so dropped there). No other page's set has it. |
| Can I try it free? | Yes. Sign up free and play the songs artists have set free, in full. Everything else needs a subscription. | Not a duplicate. Home and listeners ask "Is there a free plan?" and answer "No. Playing music requires a subscription. That is deliberate: it is what makes fake accounts pointless here..." See below. |
| What do Day Ones get? | The Day One price for as long as you stay subscribed, a numbered Day One tape, and your place in the first 100. | Home and listeners ask "What's the Day One offer?": the price against standard, and on home "The first 100 artists, 100 producers and songwriters, and 25 tastemakers get RAAYDR+ free forever." The tape is not mentioned there. Not on the artists, producers, songwriters or tastemakers pages. |
| I make music. How do I get on? | Apply as an artist, producer or songwriter. Uploading is free, your masters stay yours, and your music is never used to train AI. | No set has it. Closest are home's "Does it cost anything to upload?", "Does RAAYDR own my music?" and "Will my music be used to train AI?". |

**"Can I try it free?" against faqData and the pricing rules.** The two do not say the same thing in the same words, and they are not necessarily in conflict: the platform's `HAS_FREE_TIER` is `false` in `packages/rates/src/raaydr-rates.ts` (so "No free plan" matches), and artists can set up to `FREE_SONG_SLOTS = 5` songs free (so "play the songs artists have set free" is also true of the product). That was read off the platform checkout on this machine, whose last commit is 26 December 09:44; it was not checked against production. Which sentence the site says, and whether "Is there a free plan?" should now mention free songs, is Riz's and Ric's to word.

## Raised, not changed

- `faqData.ts` itself says (in its own comment on the tastemakers set) that three RAAYDR+ "free forever" promises survive on other pages: home's "What's the Day One offer?", artists' "What is RAAYDR+?" and producers and songwriters' "Is RAAYDR+ free for producers and songwriters?". Those answers now reach the v2 pages and their FAQPage data. Platform Rulebook G4-36 says Day One artists, producers and songwriters do get RAAYDR+ free forever, and the 25 tastemakers figure on home may be one the file's comment says Ric replaced. Not ours to reword; flagged.
- The two producers and songwriters pages share one set, so "How do producers and songwriters get paid" is on both.
