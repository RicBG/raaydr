# The signed-off raaydr.com pages are ported from prototype v0.21 in steps, assets first

- **Date:** 22 December 2026
- **Decided by:** Ric ("let's build the signed off pages", 11:52, board row 8789); the order of steps is `claude-deuce`'s call under row 8789
- **Related:** board row 8789, branch `deuce/site-v2`, reference branch `riz/site-prototype-v0.21` (never merged)
- **Status:** DECIDED. Step 1 of several; later steps add records of their own.

## The decision

The new raaydr.com is built on `deuce/site-v2`, cut from `origin/main`, by porting the signed-off
prototype in `site-prototype/` on `riz/site-prototype-v0.21`. The prototype is a single page with
hash routes. This site is Next.js with one route per page, so each signed-off page is ported into
its existing route (home, `/for-listeners`, `/artists`, `/tastemakers`, `/producers-songwriters`)
and the prototype's own images, film and silhouette points go under `public/site-v2/`, a folder that
nothing else uses, so the live site is untouched until a page is switched over.

Step 1 (this commit) moves the prototype's assets across and nothing else. No page reads them yet,
so the preview is identical to production. That is deliberate, and it is reported as such.

## Context

Row 8789 replaces rows 8617, 8627, 8711 to 8715 and 8737 as the one brief. The prototype is 124 KB of
markup, 76 KB of scene script and 300 KB of silhouette point data. Its home page is one shared WebGL
scene (`#li` and `#dt`) driven by scroll progress through every section, plus an opening animation
in an iframe that hands the RAAYDR name to the nav logo. Pieces of the hero cannot be ported
separately from that scene: the hero's colour field, the silhouette and the logo flight all read the
same frame loop.

Lint, tests and build on `origin/main` before this change: `npm run lint` exits 0 with 0 errors and 8
warnings, `npm run test` passes 268 of 268. (Board row 7138 said lint failed on main; it does not today.)

## Options rejected

- **A CSS only hero that looks like the prototype.** Quick, and it would be a reinterpretation of a
  signed-off design. Rejected.
- **Dropping the prototype's files in as one iframe or one raw HTML page.** Exact on day one, but it
  throws away the site's routes, metadata, consent banner, analytics and UTM handling, and every audience page
  would need its own copy. Rejected.
- **Overwriting `public/fonts`.** The five fonts the prototype uses already exist there under the same
  names except Reenie Beanie, which is added under `public/site-v2/fonts/`.

## Evidence

- `git ls-tree origin/riz/site-prototype-v0.21` lists `site-prototype/` with `index.html`, `main.js`,
  `opening.html`, `points.js`, `img/` (63 files), `film/` (4 mp4) and `fonts/` (6 woff2).
- `du -sh public/site-v2`: 4.2 MB. The four film files are the bulk, and are only needed by the
  audience pages.
- Not verified: that the prototype's artwork is all real published RAAYDR artwork. Row 8789 says
  it is fine for now and to swap in Codey's export (row 8730, unread by Codey at the time of writing).

## What this does not decide

The structure of the home scene as React code (one client module owning the frame loop, with sections
as ordinary components) is the next step and gets its own record. The calculator's money figures must
come from `packages/rates` in raaydr-platform and the modelled "elsewhere" line needs Codey's
sign-off before anything ships; neither is touched here.
