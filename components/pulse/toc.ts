import type { Block } from "@/lib/pulse";

/*
 * The contents list for a Pulse post (row 9320 fix 1). The headings in a post are its `##` lines, which `PostBody` draws as h2.
 * They had no id, so nothing could link to one. The id is made here, from the heading's own words, and BOTH the body and the
 * rail call this one function, so a link in the rail can never point at an id the body did not draw. A repeated heading gets
 * `-2`, `-3` so ids stay unique. Markdown marks in the heading (`**`, `_`, backticks, links) are dropped before it is read.
 */
export type TocItem = { id: string; text: string };

function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();
}

function slug(text: string): string {
  return (
    plain(text)
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

/** One entry per h2 block, in order, keyed by the block's index so the body can look its own id up. */
export function headingIds(blocks: Block[]): Map<number, TocItem> {
  const seen = new Map<string, number>();
  const out = new Map<number, TocItem>();
  blocks.forEach((block, i) => {
    if (block.type !== "heading" || block.level !== 2) return;
    const base = slug(block.text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.set(i, { id: n === 1 ? base : `${base}-${n}`, text: plain(block.text) });
  });
  return out;
}

export function tocItems(blocks: Block[]): TocItem[] {
  return [...headingIds(blocks).values()];
}
