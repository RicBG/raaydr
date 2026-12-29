/*
 * THE ATTENTION CLOCK AND RECEIPT on the home page (site v2, prototype v0.21, board row 8838).
 *
 * The page counts how long you spend on each part of itself and prints it as a till receipt, so the
 * claim "your money follows your ears" is something you can watch happen to your own attention. It is
 * counted in the browser and nothing is saved or sent (the receipt says so). This file is only the
 * arithmetic; `SiteHome.tsx` feeds it a frame at a time and `Receipt.tsx` draws it.
 *
 * Ported from the prototype's `clock()` and `print()` (`main.js`), with the same rules: a part of the
 * page under half a second is not on the receipt, the top five (phone) or seven rows are listed and the
 * rest are folded into "Everything else", and the percentages are floored with the remainder given to the
 * first row so a receipt always adds up to 100.
 */

export type Chapter = { k: string; t: number };

/** No scroll, key, touch or pointer for this long and the clock stops counting. */
export const IDLE_AFTER_MS = 30_000;

/** "1:05". */
export const mmss = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export type ReceiptRow = { k: string; t: number; pct: number };
export type ReceiptView = { rows: ReceiptRow[]; total: number };

export function receiptView(chapters: readonly Chapter[], maxRows: number): ReceiptView {
  const counted = chapters.filter((c) => c.t >= 0.5).sort((a, b) => b.t - a.t);
  const total = counted.reduce((s, c) => s + c.t, 0) || 1;
  const top: Chapter[] = counted.slice(0, maxRows);
  const rest = counted.slice(maxRows).reduce((s, c) => s + c.t, 0);
  if (rest) top.push({ k: "Everything else", t: rest });
  const pct = top.map((c) => Math.floor((c.t / total) * 100));
  const missing = 100 - pct.reduce((x, y) => x + y, 0);
  if (pct.length) pct[0] += missing;
  return { rows: top.map((c, i) => ({ k: c.k, t: c.t, pct: pct[i] })), total };
}

/** The "Attention paid" line: under a second and a bit shows as nothing, as the prototype does. */
export const attentionPaid = (total: number): string => mmss(total < 1.1 ? 0 : total);

export type Tally = {
  add: (chapter: string, seconds: number) => void;
  chapters: () => Chapter[];
  total: () => number;
  /** Bumped by `publish`; the receipt re-draws when it changes. */
  version: () => number;
  publish: () => void;
  subscribe: (fn: () => void) => () => void;
};

export function createTally(): Tally {
  const list: Chapter[] = [];
  const subs = new Set<() => void>();
  let version = 0;
  return {
    add(k, seconds) {
      let c = list.find((x) => x.k === k);
      if (!c) list.push((c = { k, t: 0 }));
      c.t += seconds;
    },
    chapters: () => list.map((c) => ({ ...c })),
    total: () => list.reduce((a, c) => a + c.t, 0),
    version: () => version,
    publish() {
      version++;
      subs.forEach((f) => f());
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

/** The colour of each part's bar on the receipt. Anything not listed is the prototype's neutral grey. */
export const CHAPTER_COLOURS: Record<string, string> = {
  "Who we are": "#9b6bff",
  "How it works": "#ff5cbd",
  "Who it’s for": "#3bce7b",
  "The maths": "#7c4dff",
  "Get the app": "#3fc8d6",
  RAAYDR: "#15151a",
};
export const CHAPTER_COLOUR_FALLBACK = "#8a8577";
