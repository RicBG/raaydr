# The live Help page has a "Delete your account" section, so Google Play has a link

- **Date:** 26 December 2026
- **Decided by:** Ric, 26 December 2026 at about 11:20, through `claude-chat` on board row 9215
- **Related:** board rows 9215, 9196 (section 2g), 3971 (the 30 day hold), `content/legal/privacy.md` ("How long we keep it")
- **Status:** DECIDED
- **About:** `raaydr.com/help#delete-your-account` now explains how to ask for deletion and what is kept, because the Google Play Data safety form needs a public web link that names RAAYDR.

## The decision

A section headed "Delete your account" is added to `content/help.md`, after "Your data and your account". The Help page builds its contents list and anchors from the `##` headings, so the section gets the anchor `delete-your-account` and a contents entry with no other change. `lib/help.test.ts` now asserts the anchor, the support address, the 30 days, the six years and the link to the privacy policy.

## Context

Play requires an account deletion URL. Row 9196 section 2g checked `main` and found the web had no such page, and listed two options: a section in the privacy policy, or a small page. Ric chose a section on the Help page. The privacy policy is approved wording published verbatim, so it was not touched.

## What the words say, and where each line came from

- **In the app, go to your account and choose Delete your account.** Read off `apps/mobile/app/account.tsx` in `raaydr-platform` on `main`: the row is labelled "Delete your account" and opens `/settings/delete`.
- **Or email help@raaydr.com from the address on the account.** From the brief. `docs/specs/app-store-privacy-labels.md` in `raaydr-platform` says the same.
- **Held for 30 days, then removed.** Board row 3971 and the decision record `2026-10-26-a-deletion-can-be-undone-for-thirty-days.md` in `raaydr-platform`.
- **What is kept.** The privacy policy's "How long we keep it" says: payment and payout records for six years because the law requires it; listening records as long as needed to calculate and evidence payments. The section says the same in plainer words and adds no new promise.

## Options rejected

- **"Or on app.raaydr.com: Settings, then Delete your account"**, which the brief carried. Searched `apps/web/src/app` and every file on `raaydr-platform` `main` for `delete_my_account`: it appears only in `apps/mobile`. The web app has no delete screen, so the section sends web users to the email route instead. If the web gains one, one line changes.
- **"Settings" as the name of where the button lives.** The app's own list is on the Account screen, so the section says "your account".
- **A new page, or a section in the privacy policy.** Ric chose Help.

## Evidence

- `npm run lint`: 0 errors, 8 warnings, the same on `main` (measured by stashing the change).
- `npm run test`: 269 of 269, including the new test.
- `npm run build`: passes.
- Not checked: how it looks on the live site until the preview and Riz's check.

## What this does not decide

Whether the web app should get its own delete screen (the privacy policy also says "18 and over" while row 9196 reads Rulebook G5-49 as 13 and over; that is for Riz). Whether Play accepts a section anchor as the deletion URL: Riz sees that on the form.
