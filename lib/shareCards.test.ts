import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUDIENCES } from "@/components/site-v2/audience/audienceData";
import { getAllPosts } from "./pulse";
import { SPLIT } from "./raaydrRates";
import { pageMetadata } from "./seo";
import { DEFAULT_SHARE_CARD, SHARE_CARDS, pulseCardFile, pulseCardUrl, shareCardAlt, shareCardForPath, shareCardUrl } from "./shareCards";

const root = join(import.meta.dirname, "..");
const og = (f: string) => join(root, "public", "og", f);

/** the width and height out of a JPEG's start of frame marker, without a dependency */
function jpegSize(path: string) {
  const b = readFileSync(path);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) throw new Error("not a JPEG marker");
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error("no start of frame");
}

/* ROWS 9848 AND 9850: a share card for every main page and every Pulse post, drawn once and committed. */
describe("share cards", () => {
  const files = [...Object.values(SHARE_CARDS).map((c) => c.file), ...getAllPosts().map((p) => pulseCardFile(p.slug))];

  it("every card exists as a 1200 by 630 JPEG under 300KB, which is what WhatsApp will take", () => {
    for (const f of files) {
      expect(existsSync(og(f)), f).toBe(true);
      expect(jpegSize(og(f)), f).toEqual({ w: 1200, h: 630 });
      expect(statSync(og(f)).size, f).toBeLessThan(300 * 1024);
    }
  });

  it("nothing is left in public/og that no page points at, and the old og.png is gone", () => {
    expect(readdirSync(join(root, "public", "og")).sort()).toEqual([...files].sort());
    expect(existsSync(join(root, "public", "og.png"))).toBe(false);
  });

  it("no source file still points at /og.png", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(join(dir, e.name)) : /\.(tsx?|css|md)$/.test(e.name) && !e.name.endsWith(".test.ts") ? [join(dir, e.name)] : [],
      );
    for (const dir of ["app", "components", "lib"]) {
      for (const f of walk(join(root, dir))) expect(readFileSync(f, "utf8"), f).not.toMatch(/["'`]\/og\.png/);
    }
  });

  it("an audience page's card carries that page's hero headline, word for word", () => {
    const byPath = { "/for-listeners": "listeners", "/artists": "artists", "/producers": "producers", "/songwriters": "songwriters", "/tastemakers": "tastemakers" } as const;
    for (const [path, key] of Object.entries(byPath)) {
      expect(SHARE_CARDS[path].headline.join(" "), path).toBe(AUDIENCES[key].h1);
    }
  });

  it("the words on a card follow the copy rules: no dashes, and no figure at all on the cards drawn from this file", () => {
    for (const c of Object.values(SHARE_CARDS)) {
      const words = [c.eyebrow, ...c.headline, c.sub].filter(Boolean).join(" ");
      expect(words).not.toMatch(/[\u2010-\u2015\u2212]|\s-\s/);
      expect(words).not.toMatch(/\d/);
    }
  });

  it("the tastemaker page's description still says the share the rates file says", () => {
    expect(AUDIENCES.tastemakers.description).toContain(`Up to ${SPLIT.tastemakers}% of every subscription`);
  });

  it("a page's metadata carries its card with width, height and alt, and twitter carries the alt too", () => {
    const m = pageMetadata({ title: "t", path: "/artists" });
    const img = (m.openGraph as { images: { url: string; width: number; height: number; alt: string }[] }).images[0];
    expect(img).toMatchObject({ url: "/og/artists.jpg", width: 1200, height: 630 });
    expect(img.alt).toContain("Thousands of listeners. Pocket change.");
    expect((m.twitter as { card: string }).card).toBe("summary_large_image");
    expect((m.twitter as { images: { url: string; alt: string }[] }).images[0]).toEqual({ url: "/og/artists.jpg", alt: img.alt });
  });

  it("a page with no card of its own shows the home card, and a Pulse post has its own", () => {
    expect(shareCardUrl(shareCardForPath("/privacy"))).toBe(shareCardUrl(DEFAULT_SHARE_CARD));
    expect(shareCardUrl(DEFAULT_SHARE_CARD)).toBe("/og/home.jpg");
    for (const p of getAllPosts()) expect(pulseCardUrl(p.slug)).toBe(`/og/pulse-${p.slug}.jpg`);
  });

  it("the alt text reads as one sentence per part and never doubles a full stop", () => {
    expect(shareCardAlt(SHARE_CARDS["/"])).toBe("RAAYDR. Attention pays. Music streaming where your subscription goes to the artists you play.");
    expect(shareCardAlt(SHARE_CARDS["/artists"])).not.toContain("..");
  });
});
