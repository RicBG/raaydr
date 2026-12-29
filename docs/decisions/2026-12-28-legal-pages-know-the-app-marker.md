# Terms, Privacy and Help know the app marker, behind one switch that stays off

**Date:** 28 December 2026. **Board:** row 9636 (Riz, from Ric at 17:07), row 9649 (Riz: Help joins, switch waits for store builds), row 9651 item A. **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was decided

1. **One constant, `LEGAL_FULL_CHROME_ON_WEB` in `lib/legalChrome.ts`, and it is `false`.** With it false, `/terms`, `/privacy` and `/help` show the link free legal header and footer to everybody, which is row 7729 as it was. Nothing in `ChromeGate` below the first two lines runs.
2. **With it true**, those three pages show the legal only chrome only when the address carries `?app=1`. Everyone else gets the normal site header and footer, and the legal switcher the other legal pages already have.
3. **`/help` joins the list** (row 9649): the app's Help screen opens it in the same in-app browser, and it links to the listener page, the waitlist and the sign in. **This is the one visible change with the switch off:** the web `/help` page now has the link free chrome too, until Riz flips the switch. Before this it had the full site.
4. **The marker is exactly `app=1`**, the same words as `APP_MARKER_PARAM` and `APP_MARKER_VALUE` in the app (Donny, PR #1360).
5. **The marker is sticky.** The legal switcher, the side list, the four footer links and the links inside the legal text all keep `?app=1` when the visitor arrived with it (`MarkedLink`), so a reviewer who moves from Terms to Privacy keeps the link free view.
6. **Riz flips the switch, not a builder**, and only after the next store builds (iOS and Android) carry the marker natively (row 9649 answer 2). An over the air update leaves a window for an install that has not fetched it, and no store build today sends the marker (row 9648).

## How it reads the address, and why

`useSyncExternalStore`, not `useSearchParams`. `useSearchParams` would push the whole page behind a Suspense boundary and out of the static HTML (Next docs, "Prerendering"). `useSyncExternalStore` renders its server snapshot on the server and during hydration, then the real value, so every page stays static and there is no hydration mismatch.

**The server snapshot is "marked" for the gate**, so the HTML of the three pages is always the link free one and the full navigation is never in it. With the switch on, a web visitor therefore sees the legal header for the moment before the page hydrates, then the full header. That flash is the price of the safe default. It is not there while the switch is off.

## What was checked

`lib/legalChrome.test.ts` tests the decision with the switch off and on, with and without the marker, for all three paths, and the other legal pages in every state; and that the gate does not use `useSearchParams`. A production build was driven in Chromium at 1440 in both states, with the switch flipped for the test and put back: off, all three pages show no site links with or without the marker and the footer links carry `?app=1` when it is present; on, `/terms` and `/help` without the marker show the full site (header, `/for-listeners`, sign in), and with `?app=1` show none of it.

## What was not done

Not flipped. No app change (Donny's). `PageJoin`, the sign up form at the foot of `/help`, stays in the legal only view: it is a form, not a link to prices or a sign in.
