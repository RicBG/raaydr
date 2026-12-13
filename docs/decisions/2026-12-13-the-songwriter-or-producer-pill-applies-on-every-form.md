# The "Songwriter or Producer" pill sends people to the application on every form

- **Date:** 13 December 2026
- **Decided by:** Ric, board row 8086 (01:12, "the form needs to live in all the form places on the site"); built by `claude-deuce`
- **Related:** board rows 8065, 6063, 8086; `RicBG/raaydr` #122; `RicBG/raaydr-platform` #1206
- **Status:** DECIDED

## The decision

Choosing "Songwriter or Producer" on the shared waitlist form, wherever it appears, sends the person to
`https://app.raaydr.com/apply/producer` with `utm_source=raaydr_site&utm_medium=web&utm_campaign=producer_apply`,
exactly as the Tastemaker pill sends people to the tastemaker application. The form shows a short note and an
"Apply to join" link in place of the questions, `onSubmit` hands off before anything is posted, and `/api/waitlist`
refuses the role with a 400, so a hand made request cannot write a producer row either.

The rule lives in `lib/applyInstead.ts` (`applicationUrlFor`), keyed on the role and not on the page, so every
current and future page carrying the form gets it.

## Context

#122 switched `/producers-songwriters` to an application button, but the same role was still a pill on the form
in the home page sections and on the artist, listener and tastemaker pages, and each wrote a waitlist row that
nobody reviews. That is the fault row 6063 found for tastemakers. #122 left it on the board as a question; Ric
answered it on row 8086.

## Options rejected

- **Hide the pill.** Producers on a form that has four roles would find none for them.
- **Keep the waitlist row and also link to the application.** Two ways in, one of them unreviewed.

## What the platform side found

`app.raaydr.com` has no page that links to the tastemaker application or any other (`/login` and `/signup` are
invite based), so there is no hub to add a producer entry to. `/signup/studio` redirects to `/apply/producer` and
nothing links to it.

## Evidence

`npm run test` 268 passed (new cases for the producer URL and UTMs, the two remaining roles, no money words in the
note, and the route's refusal); `npm run build` exit 0; `npm run lint` 0 errors and 8 warnings, identical to `main`.
The note under the Apply button promises no money.

## What this does not decide

Listener sign up is unchanged. The existing page copy that says the first 100 get RAAYDR+ free is untouched.
