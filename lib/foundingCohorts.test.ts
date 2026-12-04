import { describe, expect, it } from "vitest";
import { faqData } from "./faqData";
import { FOUNDING_COHORTS } from "./raaydrRates";
import { ROLE_OFFER } from "./waitlistOffers";

// Ric ruled 100 Day One tastemaker places on 30 October 2026 (board row 5347); the platform
// cap followed on 12 November (row 5470). The site said 25 in three places until 4 December
// (row 7344) because the FAQ typed the figure and nothing compared them.
describe("founding tastemaker places", () => {
  it("is 100", () => {
    expect(FOUNDING_COHORTS.tastemakers).toBe(100);
  });

  it("is what the waitlist form tells a tastemaker", () => {
    expect(ROLE_OFFER.Tastemaker).toContain(`${FOUNDING_COHORTS.tastemakers} tastemakers`);
  });

  it("is what the FAQ says, read from the rates and never typed", () => {
    const text = JSON.stringify(faqData);
    expect(text).toContain(`${FOUNDING_COHORTS.tastemakers} tastemakers`);
    expect(text).not.toMatch(/\b25 tastemakers/);
  });
});
