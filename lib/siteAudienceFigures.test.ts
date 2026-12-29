import { describe, expect, it } from "vitest";
import {
  ARTIST_HERO_MONTHLY,
  DAY_ONE_LISTENER_LINE,
  REFERRAL_EXAMPLE_FANS,
  SPLIT_EXAMPLE_YOU_GET,
  TASTEMAKER_BROUGHT_MONTHLY,
  TASTEMAKER_PICKS_MONTHLY,
  gbp,
  referralMonthly,
} from "./siteAudienceFigures";

/*
 * The five audience pages (row 8820) print these. Codey reproduced the artist £2,136, the tastemaker
 * £128 and the £200 on row 8812; the rest are worked examples that the pages label as examples.
 */
describe("site v2 audience figures", () => {
  it("reproduces the artist hero number from the standard rate", () => {
    expect(ARTIST_HERO_MONTHLY).toBe(2136);
    expect(gbp(ARTIST_HERO_MONTHLY)).toBe("£2,136");
  });

  it("pays a pound a month for each paying listener brought, with no cap", () => {
    expect(REFERRAL_EXAMPLE_FANS.map(referralMonthly)).toEqual([50, 200, 1000]);
    expect(gbp(referralMonthly(1000))).toBe("£1,000");
  });

  it("derives the tastemaker card from the tastemaker rate and the referral reward", () => {
    expect(TASTEMAKER_PICKS_MONTHLY).toBe(128);
    expect(TASTEMAKER_BROUGHT_MONTHLY).toBe(200);
  });

  it("works the producer and songwriter example", () => {
    expect(SPLIT_EXAMPLE_YOU_GET).toBe(100);
  });

  it("states Day One as held while subscribed, never for good", () => {
    expect(DAY_ONE_LISTENER_LINE).toBe(
      "£6.99 a month for the first 100 listeners, held for as long as you stay subscribed, with your own numbered tape. After that it’s £9.99.",
    );
    expect(DAY_ONE_LISTENER_LINE).not.toMatch(/for good/i);
  });
});
