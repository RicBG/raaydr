import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SPLIT } from "./raaydrRates";

/*
 * ROW 9303 item 4: `public/llms.txt` is hand written text that quotes the revenue split, so it can drift from
 * `lib/raaydrRates.ts`. It said 15 and 30 until 26 December 2026, after the split moved to 55, 10 and 35. This
 * pins the sentence to the source rather than leaving a note asking somebody to remember.
 */
const llms = readFileSync(join(import.meta.dirname, "../public/llms.txt"), "utf8").replace(/\s+/g, " ");

describe("public/llms.txt quotes the split in lib/raaydrRates.ts", () => {
  it("names the artist, tastemaker and RAAYDR shares", () => {
    expect(llms).toContain(`${SPLIT.artists}% of every subscription`);
    expect(llms).toContain(`Up to ${SPLIT.tastemakers}% of the same subscription`);
    expect(llms).toContain(`RAAYDR keeps ${SPLIT.raaydr}%`);
  });
});
