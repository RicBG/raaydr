import { describe, expect, it } from "vitest";
import { SPLIT } from "@/lib/raaydrRates";
import { AUDIENCES } from "./audienceData";

/*
 * ROW 9257: "keep for every page the title, meta description, canonical, Open Graph image". For the three audience pages that were
 * already live, the description (which is also og:description and twitter:description) is live's own sentence, word for word,
 * read off `origin/main` on 26 December 2026. The tastemaker figure is read from the rates file, as live did.
 */
describe("the live pages keep their meta descriptions", () => {
  it("/for-listeners", () => {
    expect(AUDIENCES.listeners.description).toBe(
      "Every month you pay for music. On RAAYDR, your money follows what you actually play, not what an algorithm pushed at you.",
    );
  });
  it("/artists", () => {
    expect(AUDIENCES.artists.description).toBe(
      "On RAAYDR your income comes from your fans' subscriptions, not a global pool. Automatic splits for everyone who made the record.",
    );
  });
  it("/tastemakers", () => {
    expect(AUDIENCES.tastemakers.description).toBe(
      `Up to ${SPLIT.tastemakers}% of every subscription is ring fenced for the people who find music first. Be early and right, and the fund pays you for it.`,
    );
  });
});
