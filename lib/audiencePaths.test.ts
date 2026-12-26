import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUDIENCE_PATHS, isAudiencePath } from "./audiencePaths";
import { BOOT_PREPAINT_SCRIPT } from "./boot";
import { LENIS_OFF_ON } from "../components/LenisProvider";
import { isHomePath } from "./trackingPaths";

const read = (p: string) => readFileSync(join(import.meta.dirname, "..", p), "utf8");

describe("the five audience pages stand in for the old header, footer and curtain", () => {
  it("names exactly the five routes", () => {
    expect([...AUDIENCE_PATHS].sort()).toEqual(
      ["/artists", "/for-listeners", "/producers", "/songwriters", "/tastemakers"].sort(),
    );
  });

  it("matches them, with or without a trailing slash, and nothing else", () => {
    for (const p of AUDIENCE_PATHS) {
      expect(isAudiencePath(p)).toBe(true);
      expect(isAudiencePath(`${p}/`)).toBe(true);
    }
    for (const p of ["/", "/about", "/producers-songwriters", "/artists/x", "/tools/referral-calculator", "", null]) {
      expect(isAudiencePath(p)).toBe(false);
    }
  });

  it("is not the home page: the home page keeps its own gates", () => {
    for (const p of AUDIENCE_PATHS) expect(isHomePath(p)).toBe(false);
  });

  it("gates the page header and footer in the layout, on the home page, its short paths and all five", () => {
    /* row 9077: every other page carries the new navigation and footer from `PageChrome`, and the two legal
       only pages keep the link free chrome of row 7729 */
    expect(read("app/layout.tsx")).toMatch(
      /<AudienceGate>\s*<ChromeGate legal=\{<LegalHeader \/>\}>\s*<PageHeader \/>/,
    );
    expect(read("app/layout.tsx")).toMatch(
      /<AudienceGate>\s*<ChromeGate legal=\{<LegalFooter \/>\}>\s*<PageFooter \/>/,
    );
    expect(read("components/AudienceGate.tsx")).toMatch(/isHomePath\(pathname\) \|\| isAudiencePath\(pathname\)/);
  });

  it("stands the boot curtain down on all five", () => {
    for (const p of AUDIENCE_PATHS) expect(BOOT_PREPAINT_SCRIPT).toContain(JSON.stringify(p));
  });

  it("turns smooth scrolling off on the home page and all five, in one list", () => {
    expect([...LENIS_OFF_ON].sort()).toEqual(["/", ...AUDIENCE_PATHS].sort());
  });
});
