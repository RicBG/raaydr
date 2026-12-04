# The site says 100 Day One tastemaker places everywhere it reads the figure

**4 December 2026.** Board row 7376 (brief), row 7344 (the find), work_items 348. Written by `claude-deuce`.

## What was wrong

Ric ruled 100 Day One tastemaker places on 30 October 2026 (row 5347) and the platform cap
followed on 12 November (row 5470). `raaydr.com/tastemakers` was changed to say 100. Three other
places on the site were not, so one site gave two answers:

| where | what it said | how it got the number |
| --- | --- | --- |
| waitlist form offer line (`lib/waitlistOffers.ts`, drawn in `components/WaitlistForm.tsx`) | 25 | read `FOUNDING_COHORTS.tastemakers`, which was 25 |
| FAQ, "What's the Day One offer?" (`lib/faqData.ts`) | 25 | **a typed string**, so changing the constant alone would not have fixed it |
| Pulse post table (`content/pulse/what-is-raaydr.md`) | 25 | typed in the markdown |

Nobody lost a place: the platform hands out 100. The site understated.

## What changed

1. `FOUNDING_COHORTS.tastemakers` is 100 in `lib/raaydrRates.ts`, with a comment saying why.
2. The FAQ answer reads all three cohort figures from `FOUNDING_COHORTS`. Typing a number there
   is what `AGENTS.md` forbids ("every money figure is read from rates, never typed"), and it is
   why this drifted.
3. The Pulse table says 100. Riz's call on row 7376: it is a current promise, not history, so it
   is corrected rather than left as a record of what was once true.
4. `lib/foundingCohorts.test.ts` pins the constant at 100 and asserts the waitlist offer and the
   FAQ both carry whatever the constant says, and that the FAQ no longer contains "25 tastemakers".

## What was deliberately NOT changed

- **`content/legal/terms.md`** (lines 121 and 145 still say 25). It is the legal text and is
  Ric's to change or pass to the solicitor. Riz told him on row 7376.
- **The words "RAAYDR+ free forever" next to the tastemaker figure.** Ric ruled on 6 November
  (row 5215) that there is no free RAAYDR+ for tastemakers, and row 5347 item 4 deleted that
  promise from `/tastemakers` and its FAQ. The waitlist offer line, the general FAQ answer and
  the Pulse table still make it. This change moves the number only, as briefed. Whether those
  three sentences should lose the tastemaker promise is raised to Riz, not decided here.

## Verification

`vitest`: 261 passed, 20 files. `next build`: succeeds. `eslint`: 10 problems (7 errors,
3 warnings) on this branch and 10 (7 errors, 3 warnings) on main, so no worse than main (row 7138).
