# The privacy policy and the terms say RAAYDR is for people aged 13 and over

- **Date:** 26 December 2026
- **Decided by:** Ric, 26 December 2026 at 11:45: "could we change raaydr to 13+", carried by `claude-chat` on board row 9224. The 13 and over rule itself is Rulebook G5-49 (9 October 2026).
- **Related:** board rows 9224, 9299, 9218, 9196; Rulebook G5-49; `docs/decisions/2026-10-30-a-teenager-gets-teenage-defaults.md` in `raaydr-platform`
- **Status:** DECIDED
- **About:** the Age paragraph (and, from row 9299, section 2 of `content/legal/terms.md`) of `content/legal/privacy.md` now says 13 and over, with 18 or over for artists, producers, songwriters and tastemakers, and names the two teen defaults that exist in production.

## The decision

The Age paragraph used to read "RAAYDR is for people aged 18 and over." It now says RAAYDR is for people aged 13 and over, that artists, producers, songwriters and tastemakers must be 18 or over, and that a listener aged 13 to 17 has a profile that stays out of public listings and sees tracks marked explicit shown but unplayable. The "Last updated" line moves from 3 October 2026 to 26 December 2026.

## Context

The privacy policy is the page the Google Play listing points at. It said 18 and over while the platform lets listeners join from 13 (Rulebook G5-49) and the Play content rating is set to 13+. Found on row 9218 while building the Help page section, and raised there as a question to Riz.

## Options rejected

- **List all three teen defaults from the Rulebook line.** Rejected: "no marketing unless ticked" is not enforced anywhere yet. `may_receive_marketing()` exists in migration `20261030060000` but nothing outside that migration calls it (searched migrations, `apps`, `packages`, `scripts` on `raaydr-platform` main), and the teen decision record lists wiring it into the Day One send path as not done. A policy sentence promising it would be a claim nobody enforces.
- **Leave the "Last updated" date alone.** Rejected: a changed policy under an old date misleads. Easy to revert if Ric prefers to keep the approved date.
- **Edit terms.md too.** Rejected at first (not in the brief), then done on row 9299: see the addendum below.

## Evidence

- Explicit tracks: `play_entitlement` on production (`kpfcxakyhtxjwmcbxndc`) contains both `age_restricted` and `is_minor`; the source returns `age_restricted` for an explicit track when `is_minor(user)` is true. Applied migrations `20261030050000` and `20261030060000` are in `schema_migrations`. Read 26 December 2026.
- Profile: triggers `profiles_teen_stays_private` and `teen_profile_stays_private` exist on production; they force `appears_by_name` to false for a known 13 to 17.
- Both apply only to an account with a recorded date of birth. Invited listeners have none, so the sentence says "if you are 13 to 17", which is true of the people it describes.
- Not checked: the live signed-in web app, and whether anyone aged 13 to 17 can sign up today (the free listener signup screen was switched off at last record). The producer, songwriter and tastemaker 18 or over rule is taken from the brief; the Rulebook line only names artists.

## What this does not decide

- The "sexual content involving anyone under 18" line in the terms not allowed list is about content, not who may join, and is unchanged.
- Whether the marketing default should be added to the policy once it is wired.

## Addendum, row 9299 (Ric yes, 26 December 2026 at 16:20): the terms page

Google Play now declares RAAYDR as 13 and over, and `terms.md` section 2 said "You must be 18 or over to hold an account", which a reviewer could reject the app on. That bullet now carries the same sentence as the privacy Age paragraph, word for word, so the two pages cannot disagree. It names no money for under 18s, because the app has none. The terms "Last updated" line moves from 29 October 2026 to 26 December 2026. **The version number stays 1.3**: whether a changed age rule needs 1.4, and whether anyone must accept again, is not this change's to decide. `lib/legal.test.ts` pins the sentence on both pages. Only one age line in `terms.md` was changed; the only other mention of 18 is the content rule above.
