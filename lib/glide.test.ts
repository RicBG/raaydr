import { describe, expect, it } from "vitest";
import { glideProgress } from "./glide";

describe("glideProgress", () => {
  it("is 0 at the start and 1 at the end", () => {
    expect(glideProgress(1000, 1000, 2400)).toBe(0);
    expect(glideProgress(3400, 1000, 2400)).toBe(1);
  });

  it("is part way in between", () => {
    expect(glideProgress(2200, 1000, 2400)).toBeCloseTo(0.5, 5);
  });

  it("is never past 1 once the time is up", () => {
    expect(glideProgress(99999, 1000, 2400)).toBe(1);
  });

  it("is 0 for a frame that started BEFORE the glide did, never a minus", () => {
    expect(glideProgress(990, 1000, 2400)).toBe(0);
    expect(glideProgress(-5000, 1000, 2400)).toBe(0);
  });

  it("never turns a count into a negative figure when given a time before its start", () => {
    const to = 2136;
    for (const now of [999.9, 990, 500, 0, -1]) {
      const k = glideProgress(now, 1000, 2400);
      const e = 1 - Math.pow(1 - k, 3);
      expect(Math.round(to * e)).toBe(0);
    }
  });

  it("lands at once when there is no duration", () => {
    expect(glideProgress(0, 1000, 0)).toBe(1);
  });

  it("keeps the staggered start the figures use: a start in the future reads 0", () => {
    expect(glideProgress(1000, 1000 + 3 * 180, 1400)).toBe(0);
  });
});
