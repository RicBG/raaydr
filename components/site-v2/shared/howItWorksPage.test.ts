import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { isDarkPath } from "@/lib/darkPages";
import { PRICING, SPLIT } from "@/lib/raaydrRates";

const root = join(import.meta.dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

/* Row 9404 item 10: /how-it-works was a 404 on live. The nav, the footer and the home page's short section all go there now. */
describe("the How it works page", () => {
  const page = read("components/site-v2/shared/HowItWorksPage.tsx");

  it("has its own route, in the sitemap, and is a dark page", () => {
    expect(read("app/how-it-works/page.tsx")).toContain("HowItWorksPage");
    expect(sitemap().some((e) => e.url.endsWith("/how-it-works"))).toBe(true);
    expect(isDarkPath("/how-it-works")).toBe(true);
  });

  it("types no figure: every pound and percentage is read from the rates file", () => {
    const copy = page.replace(/^\s*(\/\*|\*|\/\/).*$/gm, "");
    expect(copy).not.toMatch(/£\s?\d/);
    expect(copy).not.toMatch(/\b\d+(\.\d+)?\s?%/);
    expect(copy).not.toMatch(/\b\d{2,}\b\s+(listeners|artists|producers)/);
    for (const name of ["PRICING", "SPLIT", "CANONICAL", "PAYOUT", "REFERRAL_REWARD", "FOUNDING_COHORTS"]) {
      expect(page).toContain(name);
    }
    expect(SPLIT.artists + SPLIT.tastemakers + SPLIT.raaydr).toBe(100);
    expect(PRICING.standard).toBeGreaterThan(0);
  });

  it("has no dash of any kind in its copy", () => {
    expect(page).not.toMatch(/[\u2013\u2014]/);
  });

  it("is where the nav, the footer and the home page's short section point, not at `/#how3`", () => {
    for (const f of ["components/site-v2/SiteNav.tsx", "components/site-v2/SiteFooter.tsx", "components/site-v2/HowItWorks.tsx"]) {
      const src = read(f);
      expect(src, f).toContain('href="/how-it-works"');
      expect(src, f).not.toContain('href="/#how3"');
    }
  });

  it("closes with the sign up block", () => {
    expect(page).toContain('source="site-v2-how-it-works"');
  });
});
