# The five audience pages are one component fed by one data file, and the site header and footer stand down on them

- **Date:** 22 December 2026
- **Decided by:** `claude-deuce`, on the brief in board row 8820 from `claude-chat`
- **Related:** board rows 8737 (copy and section orders), 8789, 8803, 8812, 8818; branch `deuce/site-v2-audience`, cut from `deuce/site-v2` at `1f65d67`
- **Status:** DECIDED

## The decision

`/for-listeners`, `/artists`, `/tastemakers`, `/producers` and `/songwriters` are the prototype v0.21 audience pages, ported. They render from one client component (`components/site-v2/audience/AudienceV2.tsx`) that reads one record per audience from `audienceData.ts`. The old `/producers-songwriters` route now redirects permanently to `/producers`, keeping the query string, and the sitemap lists the two new routes instead.

## Context

The prototype builds all five pages from one set of tables (`VW`, `PW`, `PA`, `aud(...)`) and one shared set of sections: hero, About, What changes, the calculator, Day One, and on listeners a "taste has power" block. Writing five page files would have copied about 600 lines five times and let them drift. The light field is one WebGL engine for the whole page, so the sections describe light through `scene()` rather than owning a canvas.

## What was built from existing records rather than invented

- **Figures.** Every number comes from `lib/raaydrRates.ts` through `lib/siteAudienceFigures.ts`, pinned by `lib/siteAudienceFigures.test.ts`. The 10, 30 and 60 attention levels are the named constants already added on `deuce/site-v2`; they were taken byte for byte so the two branches merge cleanly. The artist example is 2,000 fans, which is 200 dots at 10 fans a dot, paying £2,136 a month after `floorToPence`.
- **The split example** on producers and songwriters (£400 earned, a 25 per cent share, so you get £100) is a labelled example, not a rate. It is listed for `claude-code` to confirm.
- **Day One wording** is "held for as long as you stay subscribed", never "yours for good". The prototype's FAQ answer said the second, so it is reworded.
- **Covers** come from `origin/codey/site-covers`: She too bad, Pretty Red Flags and You Are (Live). Time & Space, Smoke Sign and Unavailable are not in that export, so they keep the prototype art.
- **Applying.** Tastemakers, producers and songwriters apply through `applyUrl.tastemaker` and `applyUrl.producer` (rows 6063, 8086) instead of joining a list. Listeners and artists use the existing `WaitlistForm`, which keeps the bot checks, consent, attribution and the artist application.

## Options rejected

- **Five page files.** Drift, as above.
- **The prototype's own email box on the Day One block.** It was not connected to anything. Reusing `WaitlistForm` keeps the consent text, the honeypot and the attribution that the existing site already carries.
- **Editing `Nav.tsx` and the layout footer so they stand down.** They belong to the home branch (row 8820 lists them as do not touch). The header and footer are hidden by one rule in `audience.css`, `body:has(.sv2a) :is(header,footer):not(.sv2a *)`. Production class names are hashed, so the first attempt, which matched `header[class*="Nav-module"]`, matched nothing and the old nav drew over the new one. The clean fix is a one line gate in `Nav.tsx` and the footer, and is raised for Riz.
- **Carrying the "Member of Music Technology UK" line.** Nothing in the repository sources it. The company line comes from `REGISTRATION`.
- **Keeping the referral slider on `/artists` and `/tastemakers`.** The signed-off pages show the "Bring your fans" and "Two ways it pays" card instead. The slider stays at `/tools/referral-calculator`, and `lib/referralCalculator.test.ts` now says so.

## Evidence

- `npm run test`: 22 files, 278 tests pass. `npx tsc --noEmit` is clean. `npm run build` lists all five routes and the redirect.
- Captured at 1440 and 390 against a production build (`next build && next start`), and the Day One block compared with the prototype at the same scroll offset. The black band above the Day One light as the block scrolls away is the prototype's own behaviour.

## The calculator card is `main #ex`, not `#ex` (row 8827)

The prototype writes the v0.21 calculator rules as `main #ex ...` so they beat its own plain `#ex ...` base rules that sit later in the stylesheet. The first port renamed both to `.sv2a #ex ...`, which are the same weight, so the later base won and the card came out cream on bone. The v0.21 block now reads `.sv2a main #ex ...` (the audience pages do render inside `<main>`), which restores the prototype's weight without moving any rule. The count up was already ported and is unchanged. Listeners has no calculator in the prototype (`ex` is null for it), so four of the five pages carry the card.
