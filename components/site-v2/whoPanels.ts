/*
 * THE WHO IT'S FOR PANELS, as the prototype carries them (`main.js`, the `WHO` list, prototype v0.21).
 *
 * FOUR PANELS, NOT FIVE. Producers and songwriters share one panel, with the two words on the two
 * giant rows ("Producers" over "Songwriters") and one silhouette, s14. Ric's silhouette ruling
 * (row 8789): listeners s12, artists s06, producers and songwriters s14, tastemakers s08, and no
 * others. So the producers and songwriters panel has one "See what you get" and it goes to
 * `/producers`; `/songwriters` is reached from the menu and from that page.
 *
 * Every "See what you get" goes to that audience's own route (row 8824). The pages are built on
 * `deuce/site-v2-audience`, so until the two branches join those routes answer 404 on this branch's
 * preview. That is expected and was asked for.
 *
 * No figure appears in any panel, so nothing here reads from `lib/raaydrRates.ts`.
 */
export type WhoPanel = {
  id: string;
  /** the word on the first giant row */
  top: string;
  /** the word on the second giant row */
  bottom: string;
  /** panel colour, also the `--c` the page uses */
  c: string;
  /** silhouette file in `public/site-v2/img`, no extension */
  sil: string;
  copy: string;
  label: string;
  href: string;
};

export const WHO_PANELS: readonly WhoPanel[] = [
  {
    id: "listeners",
    top: "Listeners",
    bottom: "Listeners",
    c: "#3bce7b",
    sil: "s12",
    copy: "Your favourite artist should know your name. Here they do. Every play, like and share counts, and the more you listen, the more of their world you unlock.",
    label: "For listeners",
    href: "/for-listeners",
  },
  {
    id: "artists",
    top: "Artists",
    bottom: "Artists",
    c: "#eba83a",
    sil: "s06",
    copy: "Thousands of listeners should never mean pocket change. Get paid by the people who play you.",
    label: "For artists",
    href: "/artists",
  },
  {
    id: "producers",
    top: "Producers",
    bottom: "Songwriters",
    c: "#3fc8d6",
    sil: "s14",
    copy: "Your name’s on the credits. Your money is too, every month, with nobody to chase.",
    label: "For producers and songwriters",
    href: "/producers",
  },
  {
    id: "tastemakers",
    top: "Tastemakers",
    bottom: "Tastemakers",
    c: "#e585ac",
    sil: "s08",
    copy: "You’ve been putting people on for years. Now you get paid for it.",
    label: "For tastemakers",
    href: "/tastemakers",
  },
];

/** How many times each giant word is drawn on its row. The prototype uses eight. */
export const WHO_WORD_REPEATS = 8;

/**
 * Where a giant row sits, as a distance to the LEFT in px, for a row whose repeated unit is `unit` px
 * wide and a scroll-driven offset `m`. The result is always in `[0, unit)`, so the row is only ever
 * moved left by less than one unit: its first word starts at or before the left edge and its last
 * word ends at least `(repeats - 1) * unit` from it. That is what keeps the words running unbroken
 * with no gap at any scroll point (Ric, 20 December, row 8712), so long as `unit * (repeats - 1)`
 * covers the screen: `unit >= W / (repeats - 1)`. `whoPanels.test.ts` pins both halves.
 */
export function whoRowShift(m: number, unit: number): number {
  return ((m % unit) + unit) % unit;
}
