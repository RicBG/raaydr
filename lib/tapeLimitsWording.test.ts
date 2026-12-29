import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUDIENCES } from "@/components/site-v2/audience/audienceData";
import { FOUNDING_COHORTS, TAPE_LIMITS, TASTEMAKER_DAY_ONE_PLACES } from "./raaydrRates";

/**
 * Numbered Day One tapes and free RAAYDR+ are two different numbers. Ric, 29 December 2026 at 01:02,
 * board rows 9717 and 9715 ("Yes to all your recommendations and suggestions"): 1,000 artists, 200
 * producers and songwriters and 100 tastemakers get a tape; the first 100 artists and the first 100
 * producers and songwriters also get RAAYDR+ free forever. The tape limits are read off production's
 * `tape_eligibility_cap()`. The tastemaker 100 waits on that function reaching 100 on production.
 */
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("tape limits are their own constant", () => {
  it("are 1,000 artists, 200 producers and songwriters, 100 tastemakers", () => {
    expect(TAPE_LIMITS).toEqual({ artists: 1000, producersAndSongwriters: 200, tastemakers: 100 });
  });
  it("are not the RAAYDR+ cohort and not the waitlist tastemaker places constant", () => {
    expect(TAPE_LIMITS.artists).not.toBe(FOUNDING_COHORTS.artists);
    expect(TAPE_LIMITS.producersAndSongwriters).not.toBe(FOUNDING_COHORTS.producersAndSongwriters);
    expect(Object.keys(TAPE_LIMITS)).not.toContain("plus");
    expect(Object.keys(FOUNDING_COHORTS)).not.toContain("tastemakers");
    expect(TASTEMAKER_DAY_ONE_PLACES).toBe(100);
  });
});

describe("site v2 tape lines", () => {
  it("artists join body", () => {
    expect(AUDIENCES.artists.join.body).toBe(
      "The first 1,000 artists get a numbered Day One tape. The first 100 also get RAAYDR+ free, forever. Create your account and upload your music.",
    );
  });
  it("producers and songwriters note, on both pages", () => {
    const note =
      "The first 200 producers and songwriters get a numbered Day One tape. The first 100 also get RAAYDR+ free, forever.";
    for (const key of ["producers", "songwriters"] as const) {
      const item = AUDIENCES[key].fx.items.find((i) => i[0] === "A Day One number");
      expect(item?.[1], key).toBe(note);
    }
  });
  it("how it works creators paragraph reads the numbers from the rates file", () => {
    const src = read("components/site-v2/shared/HowItWorksPage.tsx");
    expect(src).toContain("TAPE_LIMITS.artists");
    expect(src).toContain("TAPE_LIMITS.producersAndSongwriters");
    expect(src).toContain("TAPE_LIMITS.tastemakers");
    expect(src).toContain("each");
    expect(src).toContain("get a numbered tape.");
    expect(src).toContain("also get RAAYDR+ free, forever.");
  });
  it("no tape number is typed into the copy files", () => {
    for (const p of ["components/site-v2/audience/audienceData.ts", "components/site-v2/shared/HowItWorksPage.tsx"]) {
      const src = read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      expect(src, p).not.toMatch(/first (1,000|200|100) (artists|producers|tastemakers)/);
    }
  });
});
