# /artists send-back, row 9250 (26 December 2026)

Site v2, `/artists` only, branch `deuce/site-v2`, PR #126. Everything new is under the `.sv2art` class, which only the artist page carries, so no other audience page changes.

## What Ric asked for, and what was done

1. **Film card too zoomed in.** v2 drew the picture 110% wide, 8% left and 4% up. Live's `.figureVideo` is 4 / 5 with `object-fit: cover` of the 9 / 16 picture, so the picture is exactly the card's width and trimmed equally top and bottom. v2 now does the same arithmetic (`left: 0; top: -21.11%; width: 100%`). Checked against live raaydr.com/artists at 1440 and 390.
2. **Real grain.** Found, not invented. Live's page background is `PageSpectraNoise` (fixed, transparent outside the wave, mounted by `AudiencePage` in `.noiseBg`), and live lays `/textures/grain-tile-alpha.png` over everything. The platform's grain is the same tile, re-encoded (`/brand/grain-tile.webp`, multiply). v2 had used its own `grain.webp` under an overlay blend. The pale sections (`#pw`, `#beat`, `#proof`) are now transparent over the real `PageSpectraNoise` in a fixed layer, and the amber sections carry live's own tile.
3. **Type moment.** Same words and the same strike-through on scroll, as masking tape strips on a pinboard, a hand drawn underline, the hand written lines in Reenie Beanie, and the payoff as a tilted tape band with the `//` mono motif sliding past.
4. **Bring your fans.** Monthly figure is solid type. Live's grain tile and the attention wave (a row of bars, the shape of the mark) sit behind it.
5. **Pledges.** Heading is Riz's: "We put it in writing. So we can't take it back." (`lib/pledges.ts` is unchanged, so the home page and live keep theirs). The four boxes are one signed page: tape, a stamped clause and a marker line on each ruled row, a signature. The four promises are word for word.
6. **Streams.** No pound figure remains in the section. One fan, one month: a bar split by time listened. "Plays you once" and "Plays you 1,000 times" leave the slice at 12%; "Plays you most of the month" moves it to 46%. The shares are examples and the card says so.
7. **RAAYDR+.** Black with the moving dots (the same `createDayOneDots` the Join block uses, on its own canvas), the title at display size, the "Coming soon" box replaced by one quiet line, the fans by city card kept and given a glow.
8. **Closing call to action.** Live's `LiquidGradient`, with its own default colours, under a static wash of the same colours.

## Things worth knowing

- `LiquidGradient` is not imported by anything on `main` today, so its look in production has not been seen by anyone. In headless Chromium (software GL) part of its field renders grey where its colours cancel. This could not be checked on a real GPU. Raised on the board.
- Both WebGL surfaces load through `LazyMount` as live does, and are not mounted under reduced motion (the server markup is the finished static page).
- The shared dot field now exists twice on `/artists` (RAAYDR+) and once elsewhere (Join), each on its own canvas and only drawn while on screen.
