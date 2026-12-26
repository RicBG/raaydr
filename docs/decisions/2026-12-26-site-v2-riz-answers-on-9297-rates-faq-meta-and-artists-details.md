# Site v2: Riz's answers on row 9297, applied (board row 9303)

Status: done on `deuce/site-v2`, PR #126 (draft, not merged).

## Decision

Row 9303 answered seven questions from the 9297 report. What changed and what deliberately did not:

| item | answer | what was done |
| --- | --- | --- |
| 1 | keep the old streaming royalty calculator inside the v2 frame; Riz is asking Ric whether the page may name Spotify | **Nothing changed.** Its words are left alone until Ric answers. |
| 2 | `/terms` and `/privacy`: row 7729 stands, no nav | **Nothing changed.** |
| 3 | tastemaker places are 100 (production) | `content/pulse/what-is-raaydr.md`: the Day One creators table row now says 100 tastemakers. `content/legal/terms.md` is legal and Ric's, and still says 25: **not touched, raised below.** |
| 4 | `llms.txt` matches `lib/raaydrRates.ts` | `public/llms.txt` said 15% for tastemakers and 30% kept by RAAYDR. It now says up to 10% and 35%, with artists 55%, the same as `SPLIT` and the `/for-listeners` receipt. `lib/llmsTxt.test.ts` pins the three figures to `SPLIT`, so the file cannot drift again. Mutation proven: against the old file the test fails. |
| 5 | Spotify out of both home FAQ answers, text and JSON-LD | `lib/faqData.ts` home set: "What is RAAYDR?" says "Other services pay for streams"; "How is RAAYDR different…" asks about "other streaming apps", says "most streaming services", and runs `CANONICAL.claim` through the same `withoutRival` the artist and listener sets use. Both the page and the FAQPage JSON-LD read this one array. `audienceFaq.test.tsx` now asserts no "spotify" on the home page too. The built home page contains the word zero times. |
| 6 | `/producers` takes the old `/producers-songwriters` title and description | `app/producers/page.tsx` carries "Royalty Splits for Producers and Songwriters | RAAYDR" and "The split is built in, not begged for. When a record you helped make earns, your share arrives automatically." word for word from before site v2 (`7b1df70^`). The 308 from `/producers-songwriters` stays. `/songwriters` is unchanged. |
| 7 | `/artists` `#fx` back to how it was before 9282 | `AudienceV2` draws the plain description list for `artists` only; the other four pages keep `TapeRows`. The plain-list CSS is restored scoped to `#fx:not(.tr)`, so it cannot touch tape rows. `shared.test.tsx` pins both. This supersedes the line in the shared components record that said `/artists` `#fx` became tape rows. |

## Not done, and raised

- **`content/legal/terms.md` line 145 still says 25 tastemakers** (and `FOUNDING_COHORTS.tastemakers` in `lib/raaydrRates.ts` is 100 already). Legal text is Ric's; it is Riz's to take to him.
- **The home FAQ "What's the Day One offer?" answer reads `FOUNDING_COHORTS.tastemakers`**, which is 100, so it already agrees with item 3.
- **Codey was asked on row 9303 to confirm `packages/rates` agrees with 55, 10 and 35.** That is a platform question; I did not open `raaydr-platform` and have not checked it.

## Checks

`tsc` 0, `vitest` 423 of 423, `npm run lint` exit 0 with 0 errors and 9 warnings (main's own count not re-measured; row 7138 says main fails lint), `npm run build` exit 0. Not seen on the Vercel preview, which sits behind Vercel Authentication.
