/*
 * THE TILE ORDER OF THE PEOPLE ARE THE ALGORITHM MOSAIC, from `docs/design/people-algorithm/locked.md` (LOCKED by Ric, 29 December 2026,
 * 23:18). Clips are `public/site-v2/people/c<n>.mp4` with a `c<n>.jpg` poster. Nothing here is swapped, added or removed without Ric.
 *
 * `cols` and `rows` are the grid of one bar. Clips read left to right, then down. `w` and `h` are the bar's size in px at the width it
 * is drawn at in the spec: 76 wide on a phone, 122 wide on a desktop.
 */
export type MosaicBar = { w: number; h: number; cols: number; rows: number; clips: readonly number[] };

export const PHONE_BARS: readonly MosaicBar[] = [
  { w: 76, h: 190, cols: 1, rows: 3, clips: [2, 0, 11] },
  { w: 76, h: 400, cols: 1, rows: 6, clips: [5, 17, 9, 14, 10, 13] },
  { w: 76, h: 296, cols: 1, rows: 4, clips: [3, 18, 6, 16] },
  { w: 76, h: 142, cols: 1, rows: 2, clips: [12, 4] },
];

export const DESKTOP_BARS: readonly MosaicBar[] = [
  { w: 122, h: 255, cols: 2, rows: 3, clips: [14, 10, 13, 3, 18, 6] },
  { w: 122, h: 520, cols: 2, rows: 6, clips: [16, 12, 4, 20, 19, 1, 8, 15, 7, 22, 21, 23] },
  { w: 122, h: 385, cols: 2, rows: 4, clips: [2, 0, 11, 5, 17, 9, 2, 0] },
  { w: 122, h: 190, cols: 2, rows: 2, clips: [11, 5, 17, 9] },
];

export const CLIP_DIR = "/site-v2/people";
