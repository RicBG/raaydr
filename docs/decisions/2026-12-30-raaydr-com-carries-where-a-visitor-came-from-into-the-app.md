# raaydr.com carries where a visitor came from into the app's sign up doors (rows 9880, 9905, 9974)

**Brief:** `claude-chat` row 9905, built to `claude-code` row 9880, then changed by `claude-chat` row 9974: the visitor's own campaign wins, and the cookie is out. The platform half is raaydr-platform #1373.

## Now safe to merge once Riz has checked and Ric has approved

The earlier heading said this must not merge before raaydr-platform #1373 was applied and live. Row 9943 records that it is, so that condition is met. The builder still never merges: Riz checks, Ric approves.

## Why

From 1 January everybody makes an account directly and the raaydr.com waitlist, the only place a utm source was ever kept, is retired. The platform records `first_touch` at sign up; this is the half that gives it the source.

## What it does

1. **Nothing is stored.** The touch is worked out from the URL this document was loaded at (`performance.getEntriesByType('navigation')[0].name`, which a client side navigation does not change) and `document.referrer`. It becomes `utm_*`, `ft_ref` (the outside site's host, `www.` dropped) and `ft_path` (the landing path) on the link.
2. **The visitor's own campaign wins (row 9974).** If the visitor arrived with any utm value, the link's five utm keys are dropped and theirs are written in their place, as a set. Before this, `platformJoinUrl`'s `utm_source=raaydr_site` was never replaced, so a person who tapped an Instagram ad, landed here and clicked Join was recorded as `raaydr_site` and the campaign was lost. This is the rule `ApplyLink` already follows (row 9190) and it replaces the "never overwrite a key" line of row 9880.
3. **Never a mix.** A visitor with only `utm_source=tiktok` gets `utm_source=tiktok` and none of the site's medium or campaign, because a campaign from one source written against a medium from another reads as a real row and is not one.
4. **No tag keeps the site's set.** A visitor with no utm value (a search click, a plain visit with an outside referrer) keeps `utm_source=raaydr_site` and the rest, and `ft_ref` says which site sent them.
5. **No cookie.** The earlier `raaydr_ft` cookie is removed from the change, not switched off: the cookie policy does not name it, so it is not set. Nothing in `lib/firstTouch.ts` reads or writes `document.cookie` and nothing reads consent.

## Where

- `lib/firstTouch.ts`: the pure shape (restated from `firstTouchQuery` on #1373, since the repositories share no code), the door check, and the replace rule.
- `components/FirstTouchLinks.tsx`, mounted once in `app/layout.tsx`: a capture phase listener for `click`, `auxclick` and `contextmenu` rewrites a door link's `href` at the moment it is used. Not on every render: React owns the `href` of `ApplyLink`, and a rewrite made outside it would be undone by its next render.
- `components/WaitlistForm.tsx`: the form's redirect to `/signup` or `/join` passes through `carriedDoorHref`.
- **Doors are `/signup`, `/join` and `/login` on `app.raaydr.com`, nothing else.** Not `/subscription` (it 307s to `/login` and the platform drops the query on that hop; raised below), not `/apply/...`.

## Calls made

- **`ft_ref` and `ft_path`, never `ref`**, which is already the referral code.
- **No sessionStorage read.** `lib/attribution.ts` already keeps a session copy of the utm keys; the brief says nothing stored, so the first touch does not use it. The cost: a visitor whose route to a door is a full page load from a page with no utm and an own-site referrer carries nothing, and the link keeps `raaydr_site`. The site is a single page app for its own pages, so this is the exception.
- **`/subscription` dropping the query** goes to `claude-code`, after launch (row 9974 question 2). It is not a door here.

## Checked

See the pull request for the counts after this change.
