import { describe, expect, it } from "vitest";
import {
  CALC_FANS,
  CALC_LEVELS,
  CALC_NOTE_PER_STREAM,
  CALC_NOTE_PLAN_PRICE,
  CALC_START_SHARE,
  calcFigures,
  playsPerFanAt,
  pounds,
} from "./siteHomeFigures";

/*
 * Codey reproduced these on board row 8812: £2,136 for 2,000 fans at 30%, £96 elsewhere, 22 times, 712,000
 * plays, and 5, 16 and 32 plays a fan at the three levels.
 */
describe("the home page calculator", () => {
  it("opens on the prototype's example and reproduces its figures from the rates file", () => {
    const f = calcFigures(CALC_FANS.start, CALC_START_SHARE);
    expect(f.raaydr).toBe(2136);
    expect(f.elsewhere).toBe(96);
    expect(f.multiple).toBe(22);
    expect(f.streamsNeeded).toBe(712_000);
    expect(f.playsPerFan).toBe(16);
    expect(pounds(f.raaydr)).toBe("£2,136");
  });

  it("uses the three attention levels, 10, 30 and 60, and gives 5, 16 and 32 plays a fan", () => {
    expect(CALC_LEVELS.map((l) => l.share)).toEqual([10, 30, 60]);
    expect(CALC_LEVELS.map((l) => playsPerFanAt(l.share))).toEqual([5, 16, 32]);
  });

  it("floors what RAAYDR pays and never rounds it up", () => {
    /* 50 fans x 10% x 3.56 = 17.80, 150 x 10% x 3.56 = 53.40, 350 x 60% x 3.56 = 747.60: all floor */
    expect(calcFigures(50, 10).raaydr).toBe(17);
    expect(calcFigures(150, 10).raaydr).toBe(53);
    expect(calcFigures(350, 60).raaydr).toBe(747);
    for (const fans of [50, 250, 750, 1350, 4650, 9950]) {
      for (const l of CALC_LEVELS) {
        const exact = (fans * 3.56 * l.share) / 100;
        expect(calcFigures(fans, l.share).raaydr).toBeLessThanOrEqual(Math.floor(exact + 1e-9));
      }
    }
  });

  it("never shows a multiple below 1 and keeps the shorter bar visible", () => {
    const small = calcFigures(CALC_FANS.min, 10);
    expect(small.multiple).toBeGreaterThanOrEqual(1);
    expect(small.barElsewhere).toBeGreaterThanOrEqual(0.6);
    expect(small.barRaaydr).toBeLessThanOrEqual(100);
  });

  it("reads its two quoted prices from the rates file", () => {
    expect(CALC_NOTE_PLAN_PRICE).toBe("£9.99");
    expect(CALC_NOTE_PER_STREAM).toBe("£0.003");
  });
});
