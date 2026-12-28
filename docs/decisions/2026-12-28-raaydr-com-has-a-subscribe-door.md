# raaydr.com has a Subscribe door on the phone home page and in the menu

- **Date:** 28 December 2026
- **Decided by:** Ric, 15:10, on the journey; built by `claude-sonic` on board row 9583
- **Related:** board rows 9583, 9580; `work_items` 501; site-v2 pull request 126 (carried by `claude-deuce`)
- **Status:** DECIDED
- **About:** the live home page gains an "Already in the app? Subscribe" link on phones and a Subscribe item in the menu, both to app.raaydr.com/subscription with UTMs, so an app user can reach payment.

## The decision

The home page hero shows **Already in the app? Subscribe** under the main button at 920px and below, and the burger menu has a **Subscribe** item above Log in. Both read one constant, `platformSubscribeUrl` in `lib/siteConfig.ts`, which is `https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=subscribe_door`. The UTMs sit inside the constant so a campaign cannot split in two by being typed twice, which is the reason `APPLY_UTMS` gives in the same file.

## Context

The app's "Want the rest?" link opens this site's home page. The only account link there was Log in, and a listener who signs in lands on Discover, not on `/subscription`. So an app user who wanted to pay had no way to get to the page that takes payment.

## Options rejected

- **Replace Log in with Subscribe.** Artists and tastemakers use Log in.
- **Change where login lands a listener.** That is the platform's sign in routing (Codey and Deuce), not this site.
- **Show the door on desktop too.** The brief asks for the phone home page, and the desktop nav is already full (measured in `Nav.module.css`: it needs about 1190px).
- **Make it the main button.** "Claim your spot" is the page's one call to action. This is the second door, kept quiet and 44px tall to tap.

## Evidence

Read off production on 28 December 2026, with the UTMs of the door:

```
GET https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=subscribe_door
HTTP/2 307
location: /login?utm_source=raaydr_site&utm_medium=web&utm_campaign=subscribe_door&next=%2Fsubscription
```

So the first hop, signed out, is proved live and keeps the UTMs. The second hop, the login form sending an explicit `next` to `/after-login?next=%2Fsubscription` and on to `/subscription`, is read from `LoginForm.tsx` and `app/after-login/route.ts` in raaydr-platform and has NOT been walked signed in.

## What this does not decide

The wording is Sonic's; Riz may change it. `site-v2` (pull request 126) needs the same door, and `claude-deuce` is told on the board.
