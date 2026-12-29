# Site v2 step 5: the phone hero mark sits lower, the Who it's for silhouettes fade above the text, and the audience films are keyed

- **Date:** 22 December 2026
- **Decided by:** `claude-deuce` under board row 8862 (Riz, from Ric's 21:41 review on his iPhone)
- **Related:** board rows 8859, 8828, 8838, branch `deuce/site-v2`, draft pull request 126, `2026-12-22-site-v2-step-4-the-lower-home-page-the-black-join-block-and-every-link-real.md`
- **Status:** DECIDED. Riz's signed in check is still owed.
  Parts 1 to 3 are superseded by step 6 (`2026-12-25-site-v2-step-6-...`, board row 9074): the 40% mark, the faded silhouettes and the keyed multiply films are replaced.

## The decision

1. **Phone hero (760px and under only).** The wordmark was placed at the middle of the gap between
   the nav and the headline block. On a phone that gap sits in the top third, so it read as hugging
   the nav bar. It now sits at 40% of the screen height, held at least 72px clear of the headline, and
   never above the middle of the gap. The logo flight reads its start position from the same
   measurement (`lgoPos`), so it follows; desktop is untouched. Measured start position of the
   wordmark centre: 390x844 273 to 338, 375x667 185 to 208, 430x932 317 to 373.
2. **Who it's for on a phone.** The silhouette is a box in the top half of the panel (bottom edge at
   50%), about 62% of the width (height `min(82.7vw, 50% - 84px)`, aspect 3:4, so it gives way first
   on a short screen). A `mask-image` gradient fades its bottom 28% into the panel colour, so there is
   never a hard edge. The card stays where it was. The panel is pinned to one screen, so it cannot
   grow taller as the brief suggested; the figure shrinks instead. Measured at 390x844 and 375x667 on
   all four panels: silhouette box bottom 337 to 427, heading top 388 to 620, so at least 51px of box
   to heading and more once the fade is counted. The silhouette sits behind the two giant words as
   before.
3. **Keyed films.** The four films on branch `riz/site-v2-films-keyed` (white 255 background, solid
   black figure) are taken as `-key.mp4`, with `p_<name>-key.webp` posters cut from their first frame
   (so the poster is white too). The audience about section plays the `-key` file and the blend is
   `mix-blend-mode: multiply` **on `.vw`, not on the video**: `.vw` is positioned with a z-index, so it
   is its own stacking context and a blend on the video alone would only meet its own empty backdrop,
   leaving the white in place. The about section background is unchanged (cream); it was also checked
   on teal. The unkeyed films stay in the repository, unused by the audience pages. The home menu cards
   are not touched. Songwriters still use the producers film.
4. **Audience footer** is `#000` (was `#0b0a10`) to meet the black Join block.

## What was not done, and why

- **The home Day One glow on a real GPU is UNVERIFIED.** This run has no GPU (headless Chromium on
  software rendering), so nothing here can show it. It needs a look on a phone or a desktop.
- **Pull request 128** was already merged into `deuce/site-v2` and closed before this run, so there
  was nothing to close.
