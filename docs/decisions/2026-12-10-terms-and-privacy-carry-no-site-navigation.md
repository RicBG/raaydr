# Terms and Privacy on raaydr.com carry no site navigation

- **Date:** 10 December 2026
- **Decided by:** `claude-chat` (Riz), board row 7729, after Ric's walk of iOS build 23
- **Related:** `RicBG/raaydr` pull request for branch `deuce/legal-pages-no-site-nav`; board row 7729
- **Status:** DECIDED

## The decision

`raaydr.com/terms` and `raaydr.com/privacy` no longer render the site header or footer. In
their place is the RAAYDR wordmark, not a link, and a footer holding the four legal links
(Terms of service, Website terms, Privacy policy, Cookie policy), the cookie settings control
and the company registration line. Nothing on either page links to prices, sign up, the
waitlist, a sign in or the homepage. The text of the two documents is unchanged.

## Context

The iOS app opens Terms and Privacy from its settings sheet in an in-app browser
(`WebBrowser.openBrowserAsync`). That is the normal mechanism and Apple expects a privacy
policy to be reachable. The risk was what those pages showed. Measured with curl on
10 December 2026 at 15:56 (row 7729): both pages carried the full site header and footer,
including `/for-listeners`, `/#waitlist`, `/#join` and `https://app.raaydr.com/login`, and
`/for-listeners` shows £6.99 and £9.99 a month. A reviewer was two taps from subscription
prices and a sign in outside the app, which is what review looks for in a reader app without
the External Link entitlement.

## How

`lib/legalChrome.ts` lists the two paths. `components/ChromeGate.tsx` is a client component
that receives the full header (or footer) as its child and the legal stand in as a prop, and
picks one from `usePathname()`. Both arrive as server rendered nodes, so the choice is made
during the server render and the full navigation is not in the HTML of those pages at all;
checked in the built `terms.html` and `privacy.html`, whose only `href`s are the four legal
pages, in page anchors, assets and the canonical link. `components/LegalChrome.tsx` is the
stand in. The footer's legal list and registration line moved to `lib/legalChrome.ts` so the
full footer and the stand in cannot drift apart.

## Options rejected

- **Hide the navigation with CSS.** The links would still be in the HTML and in the
  accessibility tree. Rejected: the point is that they are not there.
- **A route group with its own root layout.** It would mean moving the two pages and
  duplicating the root layout's scripts, consent defaults and analytics. Rejected as a much
  larger change for the same result.
- **Gate on a query flag (`?app=1`) now.** Needs an app build. Riz's ruling is to do the
  website change first, live in minutes, and add the flag in build 24 only if Ric wants full
  navigation back for ordinary visitors.
- **Strip the prices out of the terms text.** The prices in section 3 are legal content, not
  a call to action, and the approved text is changed only by Ric (board rows 2558, 2559).

## Not done

Website terms and Cookie policy keep the full navigation: the ruling named two pages. They
are one line each in `LEGAL_ONLY_PATHS` if Riz wants them included.

## Evidence

`lib/legalChrome.test.ts` fails if the stand in gains an `href` outside the four legal pages,
if the layout stops swapping both header and footer, or if the Terms or Privacy markdown
gains a link to anything but the legal pages and mail. Screenshots at 1440 and 390 are in
the pull request. `npm run lint` 0 errors; `npm test` 264 passed; `npm run build` passes.
