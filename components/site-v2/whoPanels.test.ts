import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WHO_PANELS, WHO_WORD_REPEATS, whoRowShift } from "./whoPanels";

const root = join(import.meta.dirname, "../..");

describe("the Who it's for panels (row 8828)", () => {
  it("are four, with the signed off silhouettes and no others", () => {
    expect(WHO_PANELS.map((p) => [p.id, p.sil])).toEqual([
      ["listeners", "s12"],
      ["artists", "s06"],
      ["producers", "s14"],
      ["tastemakers", "s08"],
    ]);
  });

  it("each send 'See what you get' to that audience's own route", () => {
    expect(WHO_PANELS.map((p) => p.href)).toEqual(["/for-listeners", "/artists", "/producers", "/tastemakers"]);
  });

  it("use files that exist", () => {
    for (const p of WHO_PANELS) expect(existsSync(join(root, "public/site-v2/img", `${p.sil}.webp`)), p.sil).toBe(true);
  });

  it("carry no dash in any word a reader sees, and no money figure", () => {
    for (const p of WHO_PANELS) {
      for (const text of [p.top, p.bottom, p.copy, p.label]) {
        expect(text).not.toMatch(/[–—]|\s-\s/);
        expect(text).not.toMatch(/£|\d/);
      }
    }
  });
});

describe("the giant words run unbroken with no gap at any scroll point (Ric, 20 December, row 8712)", () => {
  it("shifts a row left by less than one word, whatever the offset", () => {
    for (const unit of [180, 640, 1311.5]) {
      for (let m = -20000; m <= 20000; m += 137.3) {
        const x = whoRowShift(m, unit);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(unit);
      }
    }
  });

  it("leaves a word under every pixel of the screen once a word is a seventh of its width or more", () => {
    /* the row starts at the left edge and is moved left by under one word, so it covers 0 to (repeats - 1) * unit at least */
    for (const W of [390, 760, 1280, 1440, 1920, 2560]) {
      const unit = W / (WHO_WORD_REPEATS - 1);
      for (let m = -5000; m <= 5000; m += 53) {
        const x = whoRowShift(m, unit);
        expect(-x).toBeLessThanOrEqual(0);
        expect(WHO_WORD_REPEATS * unit - x).toBeGreaterThanOrEqual(W);
      }
    }
  });

  it("is the same in both directions the two rows travel", () => {
    expect(whoRowShift(-1, 100)).toBe(99);
    expect(whoRowShift(101, 100)).toBe(1);
  });

  it("draws every row from the same repeat count the maths assumes", () => {
    const src = readFileSync(join(root, "components/site-v2/WhoItsFor.tsx"), "utf8");
    expect(src).toContain("WHO_WORD_REPEATS");
  });
});
