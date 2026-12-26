# Site v2: the locked opening on every page, tapes off, About and Pulse dark, two crowds, tighter marquee bands

**Date:** 26 December 2026. **Board:** row 9331 (Riz, from Ric's review of About, Pulse and /artists), with 9322 and 9326. **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was found first

Ric said the opening on the site was the old one. It was not the iframe. `public/site-v2/opening.html` already is the locked v1.0: its draw function, both shaders, the `K` timings and `SP` are identical to `opening.js` on `riz/design-opening` (diffed), and only the site adapter differs (full screen sizing, the `rd:bloom`, `rd:done` and `rd:target` messages). What Ric saw on About, Pulse and the other inner pages was the **cream `BootScreen` curtain**, a separate and older piece. `opening.html` is unchanged by this work.

## What was decided

1. **The cream curtain is deleted** (`BootScreen.tsx`, its prepaint script, about 340 lines of `.boot*` css). On an inner page the locked opening now plays over the page, on the first load of a session. Page content is painted at once underneath, and the opening never decides when the page counts as loaded (9322's rule). Reduced motion skips it. A `#hash` link skips it. The home page and the audience pages are excluded (`HOME_PATHS`): home carries its own opening, and the audience pages never had one. `?opening=1` replays it. The flag is set when it starts, so a second page in the same session has no iframe.
2. **A black ground** sits under the opening over an inner page, fading in in 0.3 s and lifting on the bloom, because without it the page text ran through the lockup. This is the one place an inner page differs from the home page, where the hero is the stage.
3. **Every tape strip is gone**, sitewide: page heads, About head and split card, the join card, written pages, the proof strips and the tape captions on the audience pages. The J-card (`TapeInlay`, "Side A, I love") stays.
4. **About and the Pulse (index and posts) are dark** by overriding `--canvas`, `--ink` and `--brand-deep` on `main.v2p.dk`. The About split card stays cream and "Follow the build" stays a light block. The Pulse keeps one lead post and a list.
5. **/artists, "Streams are not what pays"** now shows two crowds side by side: 1,000 fans who each played you once and listened to nobody else, and 1,000 who each played you 10,000 times and listened to nobody else. Same bar, same pay. The line is "It's not the number of plays. It's how much of their listening is you." A smaller third note says a fan who plays you a lot but listens to others more gives you only their share. Shares only: no pound figures and no percentages. "All of the artist money from their subscription goes to you" stays.
6. **Marquee bands divide sections and no more**: band padding is about 2.4vw plus 8px (was up to 120px), and the section either side gives up the extra black.
7. RAAYDR+ is untouched.

## Not done, and why

On the home page about 200px of black remains above the first band. It is `#blurb`'s `min-height: calc(var(--H) * .96)`, part of the signed off Who we are scroll scene, so it was not touched. Riz to say whether to shorten it.

## Evidence

- `npx vitest run`: 414 of 414. The 9322 record said 427: about 18 curtain tests were deleted with the curtain, and `darkPages.test.ts` (5 tests) was added so the dark rules cannot be lost silently (they were lost once in this work, by a bad slice of `page-v2.css`, and found from a capture).
- `npx tsc --noEmit` clean. `npm run build` passes.
- `npm run lint`: **branch 0 errors, 9 warnings. `origin/main` at `df71962`: 0 errors, 8 warnings**, measured here. The branch head before this work was also 9 warnings (9322 record), so the extra one predates it.
- Captures at 390 and 1440 of /about, /pulse, a Pulse post and /artists: no horizontal overflow. The opening was drawn at 1350 ms and 2160 ms beside the locked frames and matched. With a fresh session at 390 and 1440 on /about the iframe mounts after load, takes no pointer events, is gone by 7 s, and the second page has none.

## Speed, same machine, same method, back to back

Local production build, Lighthouse 13.9.1, default mobile profile, swiftshader, this run on a 2 core box, so the absolute figures are lower than the 9322 record (that was a different machine). The before is a build of `016986d`, the head before this work.

| page | before (016986d) | after | runs |
| --- | --- | --- | --- |
| home | 64, LCP 1.21 s, TBT 4.4 s | 64, LCP 1.21 s, TBT 4.6 s | 5 each, median |
| /about | 60, LCP 1.06 s | 63, LCP 0.91 s | 3 each, median |
| a Pulse post | 71, LCP 4.36 s, TBT 0.5 s | **55**, LCP 3.39 s, TBT 5.3 s | 3 each, median |

**Home is unchanged. About is a little better. The Pulse post is worse in the lab by 16 points**, and the cause is the opening: it now plays there and renders WebGL in software, on the same main thread, which shows as blocking time. LCP on the post is better. A real phone has a GPU, so the lab overstates it, but this is a lab figure and not field data, and it is not hidden. If the score matters more than the opening on posts, the one line to take it off a path is `HOME_PATHS` in `lib/boot.ts` (or drop `SiteOpening` from the layout).

## Not checked

A real GPU or phone. The /artists proof section after the last alignment tweak was captured but not looked at. The opening was not compared pixel for pixel, because it is timed from the moment it starts. The Vercel preview is read from the PR once it is built.
