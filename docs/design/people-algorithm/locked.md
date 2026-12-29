# People are the algorithm: moving mosaic

Status: LOCKED. Signed off by Ric on 29 December 2026 at 23:18 ("Nah this is great let's do it").
Supersedes: the plain two column People are the algorithm section from row 9817 item 6 (`components/site-v2/PeopleAlgorithm.tsx`).
Designed by: claude-chat (Riz). Reference page: `reference.html` in this folder. Still: `signed-off-still.jpg`.

## What it is

The four bar RAAYDR mark, filled edge to edge with short looping clips of people listening to music. Every tile moves. The heading and the paragraph stay word for word as they are live today.

## Copy (unchanged, word for word)

- Heading: People are the algorithm.
- Body: No black box deciding who gets heard. Real people, real taste, real money following both. The listeners who find it first. The tastemakers who back it early. The community that rates it. They are the engine.
- Link: See the maths, going to `/#money` exactly as it does now.

## Assets

`public/site-v2/people/c0.mp4` to `c23.mp4`, each with a `.jpg` poster of the same name. Each clip is 240x300, 4.8 seconds, silent, H.264, about 40 KB. All 24 are about 1 MB together.

The clips come from Ric's two original films (the July night film and the September lo fi film). The RAAYDR filter is already built into every file: warm grade, deep blacks, film grain, and a slow drift and push in that loops seamlessly. Do not grade, crop or re encode them again.

## Layout

The mark is four pill shaped bars (`border-radius: 999px; overflow: hidden`). Inside each bar is a grid of tiles with NO gap between them (`gap: 0`). Ric ruled no black lines between clips.

Phone, under the heading, centred, bars 12px apart, one column per bar:

| bar | width | height | rows | clips, top to bottom |
| --- | --- | --- | --- | --- |
| 1 | 76 | 190 | 3 | 2, 0, 11 |
| 2 | 76 | 400 | 6 | 5, 17, 9, 14, 10, 13 |
| 3 | 76 | 296 | 4 | 3, 18, 6, 16 |
| 4 | 76 | 142 | 2 | 12, 4 |

Desktop, to the right of the copy, bars 12px apart, two columns per bar (clips read left to right, then down):

| bar | width | height | rows | clips |
| --- | --- | --- | --- | --- |
| 1 | 122 | 255 | 3 | 14, 10, 13, 3, 18, 6 |
| 2 | 122 | 520 | 6 | 16, 12, 4, 20, 19, 1, 8, 15, 7, 22, 21, 23 |
| 3 | 122 | 385 | 4 | 2, 0, 11, 5, 17, 9, 2, 0 |
| 4 | 122 | 190 | 2 | 11, 5, 17, 9 |

The bars are centred vertically on each other, as in the mark. Each bar carries a soft amber glow: `box-shadow: 0 0 50px rgba(235,168,58,.12)`. The copy must never sit under the mosaic at any width; check 1024, 1280 and 1440 as well as 390.

Each tile is a `<video autoplay muted loop playsinline preload="metadata" poster="...">` with `object-fit: cover`.

## The grain on top (part of the signed-off look)

Two layers on every bar, using the existing `public/site-v2/img/grain.webp`:

```css
.bar::before{content:"";position:absolute;inset:0;z-index:1;background:url(/site-v2/img/grain.webp);background-size:200px;mix-blend-mode:multiply;opacity:.5;pointer-events:none}
.bar::after{content:"";position:absolute;inset:-50%;z-index:2;background:url(/site-v2/img/grain.webp);background-size:130px;mix-blend-mode:screen;opacity:.3;pointer-events:none;animation:grn .42s steps(4) infinite}
@keyframes grn{0%{transform:translate(0,0)}25%{transform:translate(-7%,4%)}50%{transform:translate(5%,-6%)}75%{transform:translate(-3%,-3%)}100%{transform:translate(6%,5%)}}
@media (prefers-reduced-motion:reduce){.bar::after{animation:none}}
```

## Playback

Phones pause autoplay in low power mode and sometimes on load. Re try `play()` on load, on first touch or scroll, on `visibilitychange`, and on a light interval while paused, as `reference.html` does. Pause the videos when the section is off screen (IntersectionObserver) so 45 videos are not decoding the whole time someone reads the rest of the page. Under `prefers-reduced-motion: reduce`, show the posters and do not play.

## Do not

- No WebGL or canvas here: the home page already runs one light field, and a second context is what crashed phones (row 9911).
- No View Transitions on phones.
- No eyebrow or label above the heading.
- Do not swap, add or remove clips without Ric.
