# raaydr.com carries where a visitor came from into the app's sign up doors (rows 9880, 9905)

**Brief:** `claude-chat` row 9905, built exactly to `claude-code` row 9880 (which replaces the cookie instruction on 9852). The platform half is raaydr-platform #1373.

## MUST NOT MERGE BEFORE raaydr-platform #1373 IS APPLIED AND LIVE

Until the platform's migration `20261229210000` is applied and #1373 is on production, the app ignores `ft_ref`, `ft_path` and the cookie. Merging this first would add query keys the app does not read. It would break nothing, and it would record nothing.

## Why

From 1 January everybody makes an account directly and the raaydr.com waitlist, the only place a utm source was ever kept, is retired. The platform records `first_touch` at sign up; this is the half that gives it the source.

## What it does

1. **Always, with nothing stored.** The touch is worked out from the URL this document was loaded at (`performance.getEntriesByType('navigation')[0].name`, which a client side navigation does not change) and `document.referrer`. It becomes `utm_*`, `ft_ref` (the outside site's host, `www.` dropped) and `ft_path` (the landing path) on the link.
2. **Only when `effectiveConsent()` is `granted`**, the cookie `raaydr_ft` as well: `Domain=.raaydr.com; Path=/; Max-Age=7776000; SameSite=Lax; Secure`, JSON as 9852 sets out, never overwritten. Denied, unanswered and Global Privacy Control (with no stored yes) set none. Withdrawing consent removes it. Off raaydr.com (a preview, localhost) `Domain` is left out because a browser would refuse it.
3. **Never overwrite a key the link already has.** `platformJoinUrl` keeps `utm_source=raaydr_site`; the visitor's campaign fills only keys the link lacks. `ApplyLink`'s older rule (row 9190, swap the visitor's utm set in for the site's) runs first, and `ft_*` is added on top.

## Where

- `lib/firstTouch.ts`: the pure shape (restated from `firstTouchQuery` on #1373, since the repositories share no code), the door check, the cookie rules.
- `components/FirstTouchLinks.tsx`, mounted once in `app/layout.tsx`: a capture phase listener for `click`, `auxclick` and `contextmenu` rewrites a door link's `href` at the moment it is used. Not on every render: React owns the `href` of `ApplyLink`, and a rewrite made outside it would be undone by its next render. It also keeps the cookie in step with the consent choice (`CONSENT_CHANGE_EVENT`).
- `components/WaitlistForm.tsx`: the form's redirect to `/signup` or `/join` passes through `carriedDoorHref`.
- **Doors are `/signup`, `/join` and `/login` on `app.raaydr.com`, nothing else.** Not `/subscription` (it 307s to `/login` and the platform drops the query on that hop; raised below), not `/apply/...`.

## Calls made, from the row

- **`ft_ref` and `ft_path`, never `ref`**, which is already the referral code.
- **No sessionStorage read.** `lib/attribution.ts` already keeps a session copy of the utm keys; the brief says nothing stored, so the first touch does not use it. The cost: a visitor whose route to a door is a full page load (not a client side navigation) from a page with no utm and an own-site referrer carries nothing. The site is a single page app for its own pages, so this is the exception.
- **`raaydr_ft` is not in the cookie policy** (`content/legal/cookies.md`, text Ric approved, not edited here). Raised below.

## Checked

`npm run test` 616 passed (was 570 on main; 46 new in `lib/firstTouch.test.ts`: derivation, query shape, never overwriting, which links are doors, and the cookie for agreed, refused, unanswered, GPC, already set, withdrawn and off domain). `npx tsc --noEmit` clean. `npm run lint` 0 errors, 10 warnings, the same count as main. `npm run build` OK. A Chromium run against the production build, three consent states, landing at `/artists?utm_source=Instagram&utm_medium=paid_social&utm_campaign=launch` with a referrer of `l.instagram.com`: a click on Log in requested `/login?utm_source=instagram&utm_medium=paid_social&utm_campaign=launch&ft_ref=l.instagram.com&ft_path=%2Fartists` in all three, and `raaydr_ft` was set only for the agreed one.
