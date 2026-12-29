import { describe, expect, it } from "vitest";
import {
  ATTENTION_DEFAULT,
  PER_FAN,
  SITE_ATTENTION_NOW_AND_THEN,
  SITE_ATTENTION_ON_REPEAT,
  SITE_ATTENTION_REGULARLY,
  floorToPence,
} from "./raaydrRates";

/*
 * The new home page's calculator levels (row 8818, Codey's flag on row 8812). A per fan figure is
 * floored to the penny, never rounded, so £3.56 at 10, 30 and 60 percent is 35p, £1.06 and £2.13.
 * Rounding would print 36p, £1.07 and £2.14, which is up to a penny more than the artist is paid.
 */
describe("site v2 attention levels", () => {
  it("are 10, 30 and 60, and leave the canonical default alone", () => {
    expect([SITE_ATTENTION_NOW_AND_THEN, SITE_ATTENTION_REGULARLY, SITE_ATTENTION_ON_REPEAT]).toEqual([10, 30, 60]);
    expect(ATTENTION_DEFAULT).toBe(20);
  });

  it("floor the per fan figure to whole pence", () => {
    const perFan = (pct: number) => floorToPence((PER_FAN.artist.standard * pct) / 100);
    expect(perFan(SITE_ATTENTION_NOW_AND_THEN)).toBeCloseTo(0.35, 10);
    expect(perFan(SITE_ATTENTION_REGULARLY)).toBeCloseTo(1.06, 10);
    expect(perFan(SITE_ATTENTION_ON_REPEAT)).toBeCloseTo(2.13, 10);
  });
});
