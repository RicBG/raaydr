import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { faqData } from "./faqData";
import { FOUNDING_COHORTS, TASTEMAKER_DAY_ONE_PLACES } from "./raaydrRates";
import { ROLE_OFFER } from "./waitlistOffers";

/**
 * What RAAYDR+ is allowed to say. Ric, 29 December 2026, board rows 9714 and 9715 ("Yes to all"),
 * on his 6 November ruling (row 5215): RAAYDR+ is for artists, producers and songwriters, free
 * forever for the first 100 of each, and there is no free RAAYDR+ for tastemakers. Fans by city,
 * plays, earnings and splits are free, so RAAYDR+ never sells them. Messaging fans is not on sale.
 */
const ROOT = process.cwd();
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("RAAYDR+ cohorts and tastemaker places are separate numbers", () => {
  it("RAAYDR+ is free for artists and for producers and songwriters, 100 each", () => {
    expect(FOUNDING_COHORTS).toEqual({ artists: 100, producersAndSongwriters: 100 });
  });
  it("tastemakers have places, not a RAAYDR+ cohort", () => {
    expect(Object.keys(FOUNDING_COHORTS)).not.toContain("tastemakers");
    expect(TASTEMAKER_DAY_ONE_PLACES).toBe(100);
    expect(ROLE_OFFER.Tastemaker).toBe("There are 100 Day One tastemaker places.");
    expect(ROLE_OFFER.Tastemaker).not.toMatch(/RAAYDR\+/);
  });
});

describe("no published page promises tastemakers RAAYDR+", () => {
  const allFaq = Object.values(faqData).flat();
  it("no FAQ answer pairs tastemakers with RAAYDR+", () => {
    for (const item of allFaq) {
      const answer = item.answer;
      if (/RAAYDR\+/.test(answer)) expect(answer, item.question).not.toMatch(/tastemaker/i);
    }
  });
  it("the Pulse pricing table and the FAQ code do not type 25 tastemakers", () => {
    expect(read("content/pulse/what-is-raaydr.md")).not.toMatch(/25 tastemakers/i);
    expect(stripComments(read("lib/faqData.ts"))).not.toMatch(/25 tastemakers/i);
  });
  it("the terms mention tastemakers and RAAYDR+ together only to honour earlier sign-ups", () => {
    const section = read("content/legal/terms.md").split("## 10. RAAYDR+")[1].split("## 11.")[0];
    expect(section).toContain("The first 100 artists and the first 100 producers and songwriters get RAAYDR+ free forever.");
    expect(section).toContain("If you signed up as a tastemaker while we offered it to tastemakers, we'll honour that.");
    expect(section.replace(/If you signed up as a tastemaker[^.]*\./, "")).not.toMatch(/tastemaker/i);
  });
});

describe("no page sells a free feature as RAAYDR+", () => {
  const PAGES = ["app/artists/page.tsx", "app/producers-songwriters/page.tsx"];
  it("the RAAYDR+ sections do not sell fans by city, messaging, studio drop-ins, earnings or splits", () => {
    for (const p of PAGES) {
      const src = stripComments(read(p));
      expect(src, p).not.toMatch(/by city/i);
      expect(src, p).not.toMatch(/message the ones/i);
      expect(src, p).not.toMatch(/studio drop-ins/i);
    }
  });
  it("the producers FAQ says earnings are free, not a RAAYDR+ dashboard", () => {
    const answer = faqData.producersSongwriters.find((i) => i.question === "How do I track my earnings?")?.answer ?? "";
    expect(answer).toMatch(/free/i);
    expect(answer).not.toMatch(/RAAYDR\+/);
  });
});
