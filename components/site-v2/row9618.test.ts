import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LEGACY_HASH } from "./legacyHash";

/*
 * ROW 9618. Three things Ric asked for after the photo card tabs: shorter cards, no black band under the colour flood, and old home links
 * that land somewhere.
 */
const root = join(__dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

describe("row 9618: How it works cards and the band under the flood", () => {
  const pages = read("components/site-v2/shared/pages.css");
  it("draws the cards shorter than the old 3:4 portrait", () => {
    expect(pages).not.toMatch(/\.hw-pill\{[^}]*aspect-ratio:3\/4/);
    expect(pages).toMatch(/\.hw-pill\{[^}]*aspect-ratio:16\/9/);
  });
  it("lets nothing sit between the flood and the money section on /how-it-works", () => {
    const audience = read("components/site-v2/audience/audience.css");
    const rule = audience.split("\n").find((l) => l.startsWith("main.hw #maths{")) ?? "";
    expect(rule).toContain("margin-top:0");
  });
});

describe("row 9618: old home links", () => {
  it("maps each old anchor to a section the new home has", () => {
    const home = read("components/site-v2/SiteHome.tsx");
    for (const to of Object.values(LEGACY_HASH)) {
      expect(home).toContain(`"${to}"`);
    }
    expect(LEGACY_HASH).toEqual({ "how-it-works": "how3", manifesto: "blurb", numbers: "money" });
  });
});
