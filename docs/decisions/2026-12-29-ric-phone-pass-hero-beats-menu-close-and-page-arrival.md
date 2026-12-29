# The hero is three beats, the phone menu closes as a fade that carries across the page change, and the page rises behind it (row 9911)

- **Date:** 29 December 2026
- **Row:** 9911 (`claude-chat`, relaying Ric's pass on live raaydr.com on his iPhone in Safari at 18:47, a screen recording and two screenshots)
- **Branch:** `deuce/phone-pass-9911`, off `main` at `2b654a8`

## What Ric saw, and what was done about each

### 1. The hero is three beats, at every width

Ric: "should be over three screens not 2". The hero's scroll lines (`HELLO_FX` in `SiteHome.tsx`) were "Streaming is broken." and "So we fixed it. Now everyone wins." They are now three lines, one sentence each: "Streaming is broken.", "So we fixed it.", "Now everyone wins.", on the same mechanism, at every width (the lines are positioned by the scroll fraction `p`, not by a breakpoint).

**The timing is constrained by the card, not chosen freely.** The Who we are card starts to rise over the hero at `p` 0.5 and reaches the middle of the screen, where the lines sit, at about `p` 0.75 (measured, not assumed: card top at 390 by 844 is 675px at p 0.6, 422px at 0.75, and 1440 by 900 gives 720 and 450). A first version that spread the beats to `p` 0.72 had the last line hidden behind the card at 390. So the three beats are fully in at about 0.19, 0.39 and 0.58, each fully out before the next starts to come in (never two lines together), and the last is fully up from 0.58 and held until the card covers it.

| line | in | out |
| --- | --- | --- |
| Streaming is broken. | 0.14 to 0.19 | 0.28 to 0.33 |
| So we fixed it. | 0.34 to 0.39 | 0.47 to 0.52 |
| Now everyone wins. | 0.53 to 0.58 | never (the card covers it) |

The page's scroll length is untouched: `#hello` stays three screens high. Lengthening it would move every section below it and the card's rise, which is not what Ric asked for.

### 2. The menu close button's ring

Ric's screenshot showed a cyan ring on the X after a tap, low and right of the button. Two causes were addressed. **The ring was an `outline`** (the site-wide `:focus-visible` rule), which sits off the button's own shape whenever something moves it; and that rule also set a border radius that squares off any round or pill control on focus. **And the menu moved focus onto the X by script every time it opened**, which Safari shows as a keyboard focus ring even after a touch.

- `#mb` and `#mx`, the two round buttons, now draw their ring as a `box-shadow` of 3px in the site's cyan. A shadow is the button's own border box, so it is concentric with the button by construction. It shows for `:focus-visible` only.
- The menu now tracks whether the last input was a key (`modality` in `SiteNav.tsx`). Focus goes to the close button on open, and back to the menu button on close, only after a key press. After a tap focus goes to the menu container itself, which has no ring, so a tap never leaves one on the X.
- `app/globals.css`: the global `:focus-visible` rule no longer sets a border radius. The outline follows each element's own shape, so the ConsentBanner pills and any other round control keep their shape on focus. Round controls in `site-v2` that use an id selector (`#cp button`, `.sv2a #end .fs a`) already had their radius protected by specificity and were checked.

**Not reproduced on a real iPhone.** The off centre position in the screenshot could not be recreated in WebKit here, only designed out: a shadow cannot be off centre, and a tap now draws nothing at all. Riz to confirm on Ric's phone.

### 3 and 4. The menu close, and the page change through it, are one move

The recording showed a second shape (a purple wedge bottom left, a pink curve), menu text and new page text on screen together ("Blog / sh / it ev" in one frame), and one frame with the circle stuck at the top right.

**Measured here on `main` first** (Chromium screencast at 390, 60 frames a second, taken every 250ms): mid wipe, the old page's orange panel and the menu text are on screen together, then a black frame, then the new page. That is the recording's symptom reproduced. Two causes:

1. **The menu was replaced mid wipe.** The home page and the five audience pages each draw their own `SiteNav`, the other pages share one in the layout. A hop between those families unmounts the `SiteNav` whose circle is still closing and mounts a new, closed one. That is the second shape and the missing frames.
2. **A `clip-path` circle left on a full screen fixed layer and animated back to nothing** is not clean in WebKit.

**What it does now** (`SiteNav.tsx`, `site-v2.css`, `globals.css`):

- A tap on an internal menu link does **not** close the menu. It marks the hop in module scope, which survives a client side page change, and the page changes underneath the opaque menu.
- When the new page is in, the menu **fades by opacity alone, 220ms**, and holds no clip-path at rest. If the new page has its own `SiteNav` (the instance changed), that one starts open and quiet (class `q`, no wipe in) and fades, so the menu is one continuous object across the hop. Two animation frames are waited first so the new page has painted under the menu; with one, the menu would be removed before it was ever drawn.
- At the same moment the arriving page's `<main>` rises: `.page-arrive` is now **320ms and a 20px rise**, it was 220ms and 8px, too slight to read and hidden under the old wipe. So the move reads as: menu holds, menu fades while the page rises into place.
- Opening is still the circle wipe, as a **one shot keyframe** that is gone when it ends, so nothing is held at rest. **The keyframes sit at the top level of `site-v2.css` on purpose**: the first build nested them inside `.sv2` and the compiler dropped them silently (found by grepping the built CSS, and it coincided with a layout fault on the home page that went away when it was fixed).
- If a hop never lands, the menu closes itself after 2 seconds. A link to the page you are already on closes at once. A modified click (new tab) closes at once.
- Opacity and transform only. **No View Transitions API on phones**, `RouteTransition` is untouched. With `prefers-reduced-motion: reduce` the global motion rules apply and `.page-arrive` is off.

**The plain 200ms fade Riz offered as the fallback is what the close is.** The open wipe was kept because only the close was reported, but if it also misbehaves on Ric's phone it is one line (`animation` on `#menu.o`) to remove.

## Numbers

Software rendered WebKit on Linux, iPhone 13 profile, against a local `next start`. It counts exactly and cannot say what a real iPhone's limit is.

| | main | this branch |
| --- | --- | --- |
| Web Vitals at 390, median of 5, Chromium: `/` FCP, LCP, CLS | 164, 164, 0 | 168, 168, 0 |
| `/for-listeners` | 172, 172, 0 | 164, 164, 0 |
| `/artists` | 172, 172, 0 | 168, 168, 0 |

30 laps, five pages, 150 page changes: by link click (`webkit-cycle.js`, the row 9736 run), **0 crashes, 0 failed hops, 0 view transitions started**, resident memory 1,242MB on lap one to 2,037MB on lap 30 (peak 2,188MB), the same shape as row 9817's run (1,330 to 2,055). The 448 console errors are the same ones as before (WebGL context recycling and the two `_vercel` scripts that do not exist off Vercel). By menu (`webkit-menu-cycle.js`, new, open the menu and tap the link on every hop): **150 page changes, 0 crashes, 0 stuck hops, the menu closed after every one, no clip-path left on it after any**, resident memory 1,158MB on lap one to 1,380MB on lap 30 (peak 1,398MB), 4 console errors in all (the 404 and the two `_vercel` scripts).

## What is not done

- Not seen on a real iPhone. The frames here are Chromium (60fps screencast) and WebKit (a recording at the software renderer's frame rate, which drops frames).
- The cookie banner sits above the open menu (it did before); not in the brief.
- Nothing signed in was checked: Riz's.
