import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CLIP_DIR, DESKTOP_BARS, PHONE_BARS } from "./peopleMosaic";

const read = (p: string) => readFileSync(p, "utf8");

/*
 * ROW 10016: People are the algorithm is the moving mosaic. The spec is docs/design/people-algorithm/locked.md and it is LOCKED, so
 * these tests restate its numbers: if one fails, the build moved off the signed-off design and Ric has not ruled that.
 */
describe("row 10016: People are the algorithm moving mosaic", () => {
  it("phone and desktop bars are the locked sizes and tile order", () => {
    expect(PHONE_BARS.map((b) => [b.w, b.h, b.rows, b.clips.join(",")])).toEqual([
      [76, 190, 3, "2,0,11"],
      [76, 400, 6, "5,17,9,14,10,13"],
      [76, 296, 4, "3,18,6,16"],
      [76, 142, 2, "12,4"],
    ]);
    expect(DESKTOP_BARS.map((b) => [b.w, b.h, b.rows, b.clips.join(",")])).toEqual([
      [122, 255, 3, "14,10,13,3,18,6"],
      [122, 520, 6, "16,12,4,20,19,1,8,15,7,22,21,23"],
      [122, 385, 4, "2,0,11,5,17,9,2,0"],
      [122, 190, 2, "11,5,17,9"],
    ]);
  });

  it("every bar fills its grid and every clip and poster exists", () => {
    for (const b of [...PHONE_BARS, ...DESKTOP_BARS]) {
      expect(b.clips.length).toBe(b.cols * b.rows);
      for (const c of b.clips) {
        expect(existsSync(`public${CLIP_DIR}/c${c}.mp4`)).toBe(true);
        expect(existsSync(`public${CLIP_DIR}/c${c}.jpg`)).toBe(true);
      }
    }
    const used = new Set([...PHONE_BARS, ...DESKTOP_BARS].flatMap((b) => b.clips));
    expect(used.size).toBe(24);
  });

  it("the copy is the live site's, word for word, and there is no eyebrow", () => {
    const s = read("components/site-v2/PeopleAlgorithm.tsx");
    expect(s).toContain("People are the algorithm.");
    expect(s).toContain("No black box deciding who gets heard.");
    expect(s).toContain("See the maths");
    expect(s).toContain('href="/#money"');
    expect(s).not.toMatch(/eyebrow|className="eb"/);
    expect(s.indexOf("<PeopleMosaic />")).toBeLessThan(s.indexOf('className="pc"'));
  });

  it("no gap between tiles, no WebGL or canvas, grain and drift as locked", () => {
    const css = read("components/site-v2/people-algorithm.css");
    expect(css).toContain("#people .pm-t{position:relative;z-index:0;display:grid;gap:0;");
    expect(css).toContain("box-shadow:0 0 50px rgba(235,168,58,.12)");
    expect(css).toContain("background-size:200px;mix-blend-mode:multiply;opacity:.5");
    expect(css).toContain("background-size:130px;mix-blend-mode:screen;opacity:.3");
    expect(css).toContain("animation:pmgrn .42s steps(4) infinite");
    expect(css).toMatch(/prefers-reduced-motion:reduce\)\{#people \.pm-bar::after\{animation:none\}/);
    const js = read("components/site-v2/PeopleMosaic.tsx") + read("components/site-v2/PeopleAlgorithm.tsx");
    expect(js).not.toMatch(/getContext|<canvas|new Three|startViewTransition/);
  });

  it("plays only what is visible, pauses off screen, and shows posters under reduced motion", () => {
    const js = read("components/site-v2/PeopleMosaic.tsx");
    for (const needle of ["IntersectionObserver", "visibilitychange", "prefers-reduced-motion: reduce", "touchstart", "autoPlay", "playsInline", "muted", "loop"]) {
      expect(js).toContain(needle);
    }
  });

  it("sits after Who it's for and before the calculator on home, and on the listener and tastemaker pages", () => {
    const home = read("components/site-v2/SiteHome.tsx");
    const at = (tag: string) => home.lastIndexOf(tag);
    expect(at("<WhoItsFor />")).toBeLessThan(at("<PeopleAlgorithm />"));
    expect(at("<PeopleAlgorithm />")).toBeLessThan(at("<Calculator />"));
    expect(home).toMatch(/const SECTIONS = \[[^\]]*"who", "mq2", "people", "money"/);
    const aud = read("components/site-v2/audience/AudienceV2.tsx");
    expect(aud).toMatch(/<NoBuyLine \/>\s*<PeopleAlgorithm \/>/);
    expect(aud).toMatch(/<ListenerReceipt \/>\s*<PeopleAlgorithm \/>/);
    expect(aud.match(/<PeopleAlgorithm \/>/g)).toHaveLength(2);
  });
});
