# Going to /artists from another page: the grain waits, compiles without blocking, and a stuck page change falls back to a plain load

**Date:** 28 December 2026. **Board:** row 9651 item B (Riz, from Ric at 18:49: going from the listeners page to the artists page "always seems to crash", takes long, shows nothing, and only a reload shows it). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was found, and what was not

**Not reproduced.** A production build, driven in headless Chromium (software GL, no real GPU), all 20 audience page pairs by an ordinary client side link, at 1440 and at an iPhone 13 size with 4x CPU and slow 4G, cold and after a deep scroll, through the real phone menu: every page showed its heading on the first navigation, no console errors, no hydration error, no overflow or cover left behind (`body` overflow `clip visible`). **Reading the page for a hang this way does not find one**, so this record does not claim to have found Ric's.

**What is different about /artists, and is the cause I think it is, UNVERIFIED on a real GPU.** `/artists` is the only audience page that builds `PageSpectraNoise`: a full screen WebGL canvas whose fragment shader is a large neural network (eight 4x4 matrix multiplies per pixel). It was built the instant the page mounted, which on a client side link is in the middle of the page change, and it compiled with blocking calls (`getShaderParameter`, `getProgramParameter`), which stall the page's main thread until the GPU has finished. On a real GPU or a phone that compile is the long wait; a browser that reclaims the old page's contexts at the same moment can then hand back a context that is already lost. That last part WAS seen here: on a second visit to `/artists` in a dev build the console reported `Shader compile error: null` twice, which is what a lost context returns.

## What was decided

1. **The grain is built after the page has settled**, 800 ms after mount and then at an idle moment (at most 2 s more) (`ArtistNoise`). The server markup is the static wash, so nothing is missing meanwhile.
2. **It compiles without waiting for the GPU.** Both shaders are compiled and the program linked with no status read; where the browser has `KHR_parallel_shader_compile` the page polls `COMPLETION_STATUS_KHR` every 50 ms and carries on painting. Where it does not, the old blocking read is still used. If the program is not ready in 4 s, or the context is lost, the canvas is given up and the static wash stays.
3. **It draws at 0.55 of native size** (was 0.75). The wave is a soft, out of focus ambient, so this is the lever on per frame GPU cost; it is the one visible change and it is a softness, not a layout.
4. **A stuck or blank page change falls back to a plain page load** (`NavSafetyNet`, rules in `lib/navSafetyNet.ts`). A link to another page of the site that has not changed the address in 6 s loads that address the ordinary way. A page change that lands with almost no text in `<main>` 2.5 s later reloads once per address per tab. This is the reload Ric was doing by hand, done for him, and it covers a cause nobody has found yet as well as this one.

## Measured here, before and after (headless, software GL)

Time from the click to the page heading on screen, ms, client side link to `/artists`:

| from | desktop 1440 before | desktop after | phone, slow before | phone, slow after |
| --- | --- | --- | --- | --- |
| listeners | 264 | 242 | 1349 | 1005 |
| producers | 303 | 280 | 848 | 1159 |
| songwriters | 342 | 258 | 1332 | 1324 |
| tastemakers | 272 | 292 | 918 | 1305 |

**That is the same within noise, and it is meant to be**: nothing was hanging here. What moved is when the heavy work starts: the grain's context was created 318 ms after the click and is now created at about 1000 ms, after the page is on screen, and its compile no longer makes a blocking read. The safety net was tested by holding the page change's server request for 30 s: the page arrived by a plain load at about 7 s (6 s wait plus the load).

## What is still open

A real device is needed to confirm the cause. If Ric still sees it on the preview, the one thing to capture is the browser console on the blank page (any `Shader compile error`, `Program link error` or a red error) and which device it is. The safety net means it should now fix itself in about 6 seconds rather than needing a reload.
