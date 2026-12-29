import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./AudienceV2";
import { AUDIENCES } from "./audienceData";
import { DISTRIBUTABLE, PER_FAN, PRICING, SPLIT } from "@/lib/raaydrRates";

/*
 * ROW 9237 (Ric, 12:24, 26 December): /for-listeners carries live's "Do the maths: where your £9.99 goes". Every figure
 * is read from the rates file, and the receipt's lines add up.
 */
const html = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES.listeners} />);
const sec = html.slice(html.indexOf('id="maths"'), html.indexOf('id="join"'));
const text = sec.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("the listener page carries the receipt (row 9237)", () => {
  it("sits after What changes and before the join block", () => {
    expect(html.indexOf('id="fx"')).toBeLessThan(html.indexOf('id="maths"'));
    expect(html.indexOf('id="maths"')).toBeLessThan(html.indexOf('id="join"'));
  });

  it("opens on the standard price with both tiers offered", () => {
    expect(text).toContain(`Where your £${PRICING.standard.toFixed(2)} goes.`);
    expect(text).toContain(`£${PRICING.dayOne}`);
  });

  it("uses live's step labels, names and footnote", () => {
    for (const s of [
      "Tax, publishing royalties and card fees come off first",
      "What is left splits three ways",
      "Artists",
      "Tastemakers",
      `up to ${SPLIT.tastemakers}%`,
      `${SPLIT.artists}%`,
      `${SPLIT.raaydr}%`,
      "not of your whole subscription",
      "By name.",
    ]) {
      expect(text).toContain(s);
    }
  });

  it("adds up: price minus costs is what is left, and the shares are SPLIT's", () => {
    const costs = (PRICING.standard - DISTRIBUTABLE.standard).toFixed(2);
    expect(text).toContain(`£${costs}`);
    expect(text).toContain(`£${DISTRIBUTABLE.standard.toFixed(2)}`);
    expect(SPLIT.artists + SPLIT.tastemakers + SPLIT.raaydr).toBe(100);
    expect(text).toContain(`£${PER_FAN.artist.standard.toFixed(2)} of your`);
  });

  it("names no rival service and is on no other audience page", () => {
    expect(text.toLowerCase()).not.toContain("spotify");
    for (const key of ["artists", "tastemakers", "producers", "songwriters"] as const) {
      expect(renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />)).not.toContain('id="maths"');
    }
  });
});
