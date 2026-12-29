# A touch phone gets no WebGL, every context is released on unmount, and a failing page shows a Reload button (row 9682)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft). **Author:** `claude-deuce`. **Source:** board row 9682 (Riz, from Ric at 19:51).


> **Superseded in part on 29 December 2026 by [row 9736](2026-12-29-a-phone-page-change-has-no-view-transition-and-the-site-reports-its-own-crashes.md).** Ric's iPhone still crashed with no WebGL at all, and WebKit measurements found the page change animation (view transitions) as the cause. The home light and the silhouette films are back on phones; the release on unmount and the error boundaries stand.

## The decision

1. On a touch phone (coarse primary pointer, short screen side of 820 CSS px or less) the site creates **no WebGL context at all**. Every WebGL surface keeps its static stand-in.
2. Every WebGL context the site creates is **lost on unmount** (`WEBGL_lose_context`) and its buffers and program deleted.
3. The site has an **error boundary** (`app/error.tsx`, `app/global-error.tsx`): one silent retry per address per minute, then the words "That page did not load" and a Reload button. Never a blank tab.

## Context

Ric, on his iPhone on the preview at head `5e7ecff`: it crashed "cycling between the artist page and various different pages", on the tastemaker page and on the artist page from the listener page. Row 9651 B had already moved the artists grain later and made its compile non-blocking; it did not stop the crash, and it now hit Tastemakers too, so a single heavy page was the wrong suspect. The pattern was something that piles up with every page change.

Reading every canvas on the site (list below) found two that **never released their context**: the home light engine (`engine.destroy` removed listeners and stopped the loop only) and the Day One dots (`destroy() {}` with a comment saying React removes the canvas, "so there is nothing to release"). Removing a canvas from the page does not free its context; the browser frees it on a later garbage collection, which on a phone comes after the next page change. Each audience page builds up to four contexts (film, Day One dots, the RAAYDR+ dots, and on Artists the grain), and iOS Safari allows few per tab.

### Every WebGL and 2D canvas on the site

| Component | Where it runs | Context | Released before | Now |
| --- | --- | --- | --- | --- |
| `site-v2/engine.ts` (the light, canvas `#li`) | Home | webgl | **no** | released, none on a phone |
| `site-v2/audience/dayOneDots.ts` (`#dp`, `#dp2`, two per page) | Artists (RAAYDR+), Producers, Songwriters, Listeners, Tastemakers Day One and RAAYDR+ blocks | webgl | **no** | released, none on a phone |
| `site-v2/audience/AlphaFilm.tsx` | every audience page hero film | webgl | yes | none on a phone (poster stays, no second video decoder) |
| `PageSpectraNoise.tsx` (via `ArtistNoise`) | Artists | webgl | yes | none on a phone (static wash stays) |
| `DotPulse.tsx` | older audience page layouts | webgl | yes | none on a phone |
| `MetaballField.tsx`, `RaaydrOrb.tsx`, `LiquidGradient.tsx` (ogl) | older layouts and About callouts | webgl | yes | none on a phone |
| `ui/animated-gradient.tsx` | older layouts | webgl2 | yes | none on a phone |
| `DotPulse.tsx` line 142, `LiquidGradient.tsx` line 68 | helper canvases | 2D | n/a | unchanged (2D has no context cap) |

## What changed

- `lib/webgl.ts`: `webglAllowed()` (false on a touch phone), `releaseGL()`. The input device decides, not the width, so a narrow desktop window still gets the light.
- The home light on a phone is a still wash of the signed off violet and cyan on black behind `#li` (`data-gl="off"`), with the site grain (the Radar filter, `#gn`) over it as always. The Day One dot blocks stay flat black on a phone. Neither is a design decision beyond "the stand-in already there"; motion can return page by page once proven on an iPhone.
- `components/ErrorScreen.tsx`, used by both boundaries.

## Options rejected

- **Keep WebGL on phones and only release contexts.** Releasing fixes the pile-up but leaves a tab on a phone holding two to four contexts and compiling shaders during every page change, the thing that stalled in row 9651 B. Ric's brief asks for none on phones, and none is the only number that cannot hit a limit.
- **Detect a phone by width.** A desktop window dragged narrow would lose the light for no reason, and a phone in landscape would get it back. The input device is the property that matters.
- **Patch `HTMLCanvasElement.prototype.getContext` once to refuse WebGL on phones.** One line, but it hides the rule from every file, and the ogl components would throw on a null context instead of falling back.

## Evidence

Script: `docs/decisions/assets/2026-12-28-9682/cycle-pages.js`. It presses the page's own links (client side, no reload) through Home, Listeners, Artists, Producers, Songwriters, Tastemakers, About, Pulse, 30 laps (240 hops, every one a link press, none a reload), logging live WebGL contexts (created and not lost; contexts are held by strong reference so garbage collection cannot hide a leak) and JS heap after a forced collection. Production builds, headless Chromium on software GL, iPhone 13 preset (390 wide, touch) and 1440.

| 240 hops | contexts created | live at end | peak live | JS heap, lap 1 to lap 30 | failed hops, page errors |
| --- | --- | --- | --- | --- | --- |
| **before**, phone preset (`5e7ecff`) | 424 | 15 | 16 | 10.3 to 32.9 MB | 0, 0 |
| **after**, phone preset | **0** | **0** | **0** | 10.2 to 32.4 MB | 0, 0 |
| before, 1440 | 419 | 15 | 16 | 9.8 to 32.0 MB | 0, 0 |
| after, 1440 | 425 | **0** | 3 | 10.1 to 32.0 MB | 0, 0 |

Before, live contexts climb by about 1.5 per hop and stop at 15 only because Chromium itself force-loses the oldest above its cap; a phone's cap is lower and its response is to kill the canvas or the tab. After, desktop releases every context it makes.

Error boundary, proved on a production build with a temporary page that throws on the client (removed again): first visit retried once silently, then showed "That page did not load" with a Reload button, the site header and footer still around it, and the retry recorded in `sessionStorage`.

Local: `tsc` clean, `npm run lint` 0 errors and 10 warnings (the same 10 as before the change; main's count not re-measured, row 7138), `npm test` 506 pass, `npm run build` OK.

## What this does not decide, and what is not proven

- **Not proven: it stops Ric's crash.** This container has no iPhone. What is shown is that the pile-up is gone and a phone-sized, touch Chromium makes zero contexts. Only Ric cycling the pages on his iPhone proves the crash is gone. If it still crashes with zero WebGL, the cause is not WebGL, and the next suspect is the JS heap below.
- **Desktop still peaks at 3 live contexts, not 1** (Home 2, audience pages 2 to 3: the film, the Day One dots, the RAAYDR+ dots). All are released on leaving the page. Getting to one needs the dot canvases to be created only while on screen, which changes how those blocks first appear, so it is not done here; it is Riz's call.
- **The JS heap grows about 0.1 MB a hop** (10 to 32 MB over 240 hops) with and without WebGL, so it is not a graphics leak. Window listeners (35 to 40) and DOM nodes (about 710) are flat across laps, so it is not listeners or nodes. Likely the Next router's client cache of page payloads; UNVERIFIED. 32 MB is nowhere near a phone's limit, but it is the next thing to look at if a crash survives.
- A phone now sees stand-ins, so the audience pages' Day One and RAAYDR+ blocks and the Artists grain are flat there. Riz should open them signed in before Ric.
