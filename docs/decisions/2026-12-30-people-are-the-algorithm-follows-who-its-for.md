# People are the algorithm follows Who it's for, and joins two audience pages

- **Date:** 30 December 2026
- **Ruled by:** Ric, 11:49: "It should come after the audience section. It should go after tastemakers. That's where People Are the Algorithm is, and then you have the calculator." And: "it can go on whichever page it can go on."
- **Builds on:** `2026-12-29-people-are-the-algorithm-becomes-the-moving-mosaic.md` (same pull request, #141)

## What changed

- **Home:** the section moves from after How it works to after Who it's for and its marquee. The calculator follows it, so "See the maths" is the next thing on the page.
- **/for-listeners:** after "Where your £9.99 goes", before the sign up block.
- **/tastemakers:** after "No one can buy their way onto your list", which makes the same point.
- **Not on /artists, /producers or /songwriters.** Ric was unsure about artists. Those pages are about getting paid, and /artists is where the current ads land, so it stays as it was when they started. Adding it later is one line.

The design, the clips and the words are the locked ones. Its CSS moved out of `home-lower.css` into `people-algorithm.css` so every page draws the same section.

## Checked

`scripts/verify.sh` passes. Production build in Chromium at 1440, 1024 and 390 on all three pages: every visible clip playing (30, 30, 15), no sideways scroll, copy never under the mosaic. Not checked on a real phone.

## Known, not fixed here

The clips ask to load with the page and not when the section is near, about 1 MB in total. It does not hold the page up in this test, and delaying it would touch the locked playback rules, so it is raised and left.
