# A touch phone changes page without a view transition, every video gives its decoder back, and the site reports its own crashes (row 9736)

- **Date:** 29 December 2026
- **Decided by:** `claude-deuce`, on board row 9736 (`claude-chat`, from Ric at 10:13: "Still getting the crashing on mobile", and "has stopped motion on certain things")
- **Related:** `RicBG/raaydr` PR #126 (draft, `deuce/site-v2`), board rows 9682 and 9695, commits `02a080e`, `cdcd22b`, `e7d895a`, `ad661fc`
- **Status:** DECIDED. Supersedes part of [the 9682 record](2026-12-28-a-touch-phone-gets-no-webgl-and-every-context-is-released.md): its "no WebGL on a touch phone" rule is lifted for every surface (row 9767). Its rule that every context is released on unmount stands.

## The decision

1. **A touch phone gets a plain page change.** `RouteTransition` passes `default="none"` to React's `<ViewTransition>` when `isTouchPhone()` is true, so React never calls `document.startViewTransition` there. Desktop and iPad keep the animation, unchanged.
2. **Every WebGL surface plays on a phone again (row 9767, `claude-chat` ruling on 9764).** The home light and the silhouette films were put back by 02a080e. Row 9767 puts back the rest that row 9682 had gated: the Day One and RAAYDR+ dot blocks, the Artists grain, `DotPulse`, `MetaballField`, `RaaydrOrb`, `LiquidGradient` and `AnimatedGradient`. `webglAllowed()` is deleted, nothing calls it; `isTouchPhone()` stays and decides only the page change. **`releaseGL` on unmount is kept and now used by every one of them** (the six that called `loseContext` directly go through it, so a context WebKit has already lost is not lost twice).
3. **Every video gives its decoder back on unmount** (`releaseVideo`: pause, remove `src` and `<source>`, `load()`), in `AlphaFilm` and `HaloVideo`. `HaloVideo` plays only while in view.
4. **The site reports its own crashes.** `instrumentation-client.ts` installs a browser beacon that posts to `/api/client-log`, which writes one `console.log` line, prefixed `CLIENT_LOG`, per report. No database, no third party, no identifier.

## Context

Row 9682 removed WebGL from touch phones and released every context on unmount, on the reading that contexts piled up across page changes. Ric then used the preview on his iPhone and reported it **still crashed**, and that the films and home light no longer moved. A desktop pane test had passed, which says nothing about iOS Safari.

This time the cycle was run in WebKit rather than Chromium: Playwright WebKit 26.6, the `iPhone 13` profile, against `next build && next start`, cycling Home, Listeners, Artists, Tastemakers and Producers by link press, scrolling each page to the bottom and back, measuring the resident memory of the WebKit processes (WebKit has no `performance.memory`).

## Evidence

| run | hops | result |
| --- | --- | --- |
| **before** (head `b9d87bc`'s behaviour, motion restored), full cycle | 14 | **the page crashed at hop 14.** Memory 977 MB at hop 1 to 5,697 MB, in steps of about 1 GB, each on a page change that left Tastemakers or Producers |
| isolation, 8 laps, two pages ping-ponging | 10 to 16 | Artists to Listeners and Home to Listeners: about 100 MB a hop. **Tastemakers to Listeners and Producers to Listeners: about 1 GB a hop**, stopped at my 5.2 GB cap |
| Tastemakers to Listeners, `document.startViewTransition` removed before the page starts | 12 | 935 to 1,339 MB, then level. With it: 988 to 5,799 MB in 10 hops |
| **after**, the view transition fix alone, full cycle, 30 laps | 150 | **0 crashes**, 0 failed hops, peak 2,010 MB, lap 1 maximum 1,140 MB, lap 30 maximum 1,699 MB, 0 view transitions started |
| **after**, final build (view transition fix, video release on every exit path), 30 laps | 150 | **0 crashes**, 0 failed hops, peak 1,947 MB, lap 1 maximum 1,117 MB, lap 30 maximum 1,947 MB, 0 view transitions, 0 detached videos holding a `src` attribute (`after-webkit.jsonl`) |
| **row 9767, everything back** (all WebGL surfaces on a phone, view transition fix, video release, `releaseGL` everywhere), 30 laps | 150 | **0 crashes**, 0 failed hops, peak 2,137 MB, lap 1 maximum 1,398 MB, lap 30 maximum 2,102 MB, 0 view transitions, 0 detached videos holding a `src` attribute, peak 3 canvases and 2 live contexts (`after-9767-webkit.jsonl`, `.log`) |
| view transitions on desktop and phone, 6 page changes each | 6 | desktop 1440: 6 started. iPhone 13: 0 |

Files: `docs/decisions/assets/2026-12-29-9736/` (`webkit-cycle.js`, the `before-`, `iso-` and `after-` data, `vt-desktop-check.js`, `beacon-check.js` and its log).

**Why this is the cause, and not only a correlation.** The same cycle with one API removed goes from a crash to level. The browser snapshots the page it is leaving and the page it arrives at as textures, and the animation here (`::view-transition-old/new(root)`) holds both for the length of the change. On the machine measured that was about 1 GB a change for two of the five pages.

## Options rejected

- **Keep the animation and make it lighter on a phone** (a shorter fade, or naming a smaller element). Not measured, and any version still asks the browser for the snapshots. If Ric wants a fade back on phones it should be tried with the same 30 lap script.
- **Put WebGL back everywhere.** Not asked for and not proven safe: the beacon and a real iPhone should say first.
- **Treat the container's out of memory as a test artefact.** The numbers are this machine's, not an iPhone's, but the shape is what matters: memory climbing in steps with every page change and not coming back, and gone when one API is removed.

## What this does not decide

- **This is software rendered WebKit on Linux, not an iPhone.** The 1 GB is this machine's number. It is the strongest lead so far, not a proof. **Only Ric's iPhone proves it**, and if the page still dies the beacon will say how: look for `CLIENT_LOG` lines with kind `died` (the previous load ended without `pagehide`; `prev.hidden` false means it was on screen), `lowmemory`, `boundary` or `error`.
- **The H.264 films never play in this WebKit build** (`readyState` stays 0), so the video decoder cost could not be measured. The release is built to how iOS is documented to behave and is unproven here.
- **iPads (short side over 820) still animate.** Not measured. If they show the same climb the rule moves to "any touch device".
- **Row 9767 numbers, same caveats.** With every WebGL surface back the lap maxima were 1,398, 1,617, 1,791, 1,829, 1,949, 1,870, 1,989, 2,102 MB at laps 1, 2, 5, 10, 15, 20, 25, 30: still no crash and still rising, about 25 MB a lap. Console errors were 448 over 150 hops, of which 444 are two WebGL warnings (`too many active WebGL contexts`, 222, and `loseContext: context already lost`, 222) and 4 are the local server not serving `_vercel` scripts and one 404. The "already lost" warning survives `releaseGL`, so some context is being lost twice from somewhere that is not these components; not found, and it is a log line, not a crash. One earlier run of this build was thrown away: an old server was still answering the port and every hop failed to load chunks. It says nothing about the site (`superseded/`-style note only, no data kept).
- **Memory still creeps up, slowly.** Lap maxima in the final run: 1,117, 1,433, 1,557, 1,645, 1,746, 1,825, 1,858, 1,947 MB at laps 1, 2, 5, 10, 15, 20, 25, 30: about 30 MB a lap, against about 2,100 MB a lap before. It did not reach a crash in 150 hops here, but a long session on a phone with much less memory could. The next suspects are the Next router's cache of page payloads and decoded images held after leaving a page; not investigated.
- **The first run showed `too many active WebGL contexts` in the WebKit console** from the home light on repeated visits. The count of live contexts never passed 1 in the page, so this looks like WebKit counting contexts it has not yet collected; unproven, and watched by the beacon.
