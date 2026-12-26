# Site v2 step 6: the phone hero mark is centred at 36%, the home silhouettes come off on phones, and the audience films are real transparency

- **Date:** 25 December 2026
- **Decided by:** `claude-deuce` under board row 9074 (Riz, from Ric's 16:01 review on his iPhone, with his own line drawn on a screenshot)
- **Related:** board rows 8862, 8864, branch `deuce/site-v2`, draft pull request 126, branch `riz/site-v2-films-alpha` (commit `b8f1719`), `2026-12-22-site-v2-step-5-phone-hero-who-its-for-silhouettes-and-keyed-films.md`
- **Status:** DECIDED. Riz's signed in check on a real iPhone is still owed.

## The decision

1. **Phone hero (760px and under only).** The mark and wordmark are centred at **36% of
   `innerHeight`**, which on iPhone Safari is the visible height with the toolbars showing. Ric's line
   on his screenshot is at (1060 - 312) / 2078 = 36% of the visible viewport; the step 5 placement
   measured about 16% on his phone. The mark keeps 64px clear of the headline. Where that is
   impossible it is scaled down first, never moved up, to a floor of 55% of its size. On a screen so
   short that 36% plus 64px of clearance does not exist at any size (390x664 and 375x667), the 36%
   line holds as far as it can and the clearance falls to a floor of 40px; below that the mark would
   move up. Measured centre as a percentage of `innerHeight`: 390x664 34.9%, 390x844 36.0%, 375x667
   35.2%, 430x932 36.0%. The flight to the nav logo reads its start from the same measurement.
   Desktop is untouched.
2. **Who it's for on a phone has no silhouette.** Under 760px the `.sl` image is `display:none` and
   the step 5 fade masks come off with it. The colour, the giant drifting words, the heading, the copy
   and "See what you get" carry the panel, and the people appear on the audience page you tap into.
   The text block is centred in the free area below the two drifting rows (they end at 11% + 62vw)
   and above the 84px the clock chip and the Artist pay pill use. Centred on the whole panel, as the
   brief first read, it printed black text over the black words. The image stays in the markup because
   `SiteHome` still moves it. If Ric wants a face back on phones, the fallback Riz named is a small
   arch window above the heading, like the audience about section. It is not built.
3. **Audience films are real transparency.** `AlphaFilm` plays
   `{name}-alpha-stacked.mp4` (H.264, 432x1536, colour on top and the alpha matte below as
   greyscale) into a `<canvas>` with WebGL: colour from the top half, alpha from the red channel of
   the bottom half, premultiplied once because the colour half is straight alpha. This replaces the
   step 5 `multiply` films, which turned the silhouettes flat black. No blend mode is used on the
   audience pages now. The poster is the transparent `{name}-poster.webp`, and the canvas takes over on
   the first drawn frame. Reduced motion shows the poster only and requests no video. Where the
   browser cannot play H.264 the page falls back to `{name}-alpha.webm` (VP9 with real alpha) in a
   plain `<video>`. Playback pauses off screen. The source video is kept 1px and invisible, not
   `display:none`, because iPhone Safari does not decode frames for a video it does not lay out.
   The `-key.mp4` files and `p_*-key.webp` posters are removed, nothing references them. Songwriters
   keep the producers film. The unkeyed films and `p_<name>.webp` posters stay, the home menu cards use them.
4. **One addition not in the brief.** The bottom 10% of the film box fades out by mask. The film frame
   ends at the shoulders, so without it there is a hard straight cut, the edge Ric rejected on the home
   panels. Delete the mask in `audience.css` to show the frame edge.

## Why

- Ric drew the line, so the number comes from his screenshot and not from a judgement about
  "centred". The step 5 measurement was taken against the wrong box: `.lgo` has both `top` and an
  older `bottom` rule and so is a zero height box, which means `top` is the mark's centre line. The
  step 5 code treated that value as a top edge in some places and a centre in others.
- A silhouette crowding the panel text was the complaint on a phone twice. Removing it is the
  smaller change than a third mechanism, and Riz made the call.
- `multiply` can only keep black or lose white. The films have colour in the hair, the beanie and the
  rim light, so only a real alpha channel keeps them. H.264 has no alpha, so the matte travels in the
  same file and the canvas combines them.

## What this does not settle

- **Real iPhone Safari is UNVERIFIED.** These were checked in headless Chrome for Testing 159 on
  software rendering. WebGL video textures on iOS Safari are a standard path, but nobody here has
  seen it on a phone. The Day One glow on a real GPU is still UNVERIFIED from step 5 as well.
- The thin dark outline round the hair on the left of the artists film is in Riz's cut, not in the
  shader.
