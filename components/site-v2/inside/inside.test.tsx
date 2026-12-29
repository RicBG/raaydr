import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  INSIDE_DROPS,
  INSIDE_FEATURES,
  INSIDE_FILTERS,
  LANDING_AFTER_LAUNCH,
  insideFeature,
  insideMatches,
} from "@/lib/inside";
import InsideFeature from "./InsideFeature";
import { InsideDrop } from "./InsideSections";
import sitemap from "../../../app/sitemap";

const root = join(import.meta.dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

/* Row 9652: Inside RAAYDR. Ten features, one list, one component, and no word on any surface that the list does not say. */
describe("Inside RAAYDR data", () => {
  it("has the ten features of row 9560's map, each with two or three plain lines", () => {
    expect(INSIDE_FEATURES.map((f) => f.slug)).toEqual([
      "attention-engine",
      "front-row",
      "wild-card",
      "signal",
      "tastemakers",
      "splits",
      "community",
      "day-one",
      "raaydr-plus",
      "bring-people-in",
    ]);
    for (const f of INSIDE_FEATURES) {
      expect(f.lines.length).toBeGreaterThanOrEqual(2);
      expect(f.lines.length).toBeLessThanOrEqual(3);
      expect(f.audiences.length).toBeGreaterThan(0);
    }
  });

  it("tags exactly the features that are not live in the app (board row 9652, read off platform main and production on 28 December)", () => {
    const notLive = INSIDE_FEATURES.filter((f) => !f.live).map((f) => f.slug);
    expect(notLive).toEqual(["attention-engine", "signal", "raaydr-plus", "bring-people-in"]);
  });

  it("maps the audience drops as row 9558's reply table does", () => {
    expect(INSIDE_DROPS.listeners).toEqual(["front-row", "wild-card", "signal", "community"]);
    expect(INSIDE_DROPS.artists).toEqual(["attention-engine", "front-row", "wild-card", "signal", "splits", "raaydr-plus"]);
    expect(INSIDE_DROPS.producers).toEqual(["splits", "raaydr-plus"]);
    expect(INSIDE_DROPS.songwriters).toEqual(["splits", "raaydr-plus"]);
    expect(INSIDE_DROPS.tastemakers).toEqual(["tastemakers", "bring-people-in"]);
    for (const slugs of Object.values(INSIDE_DROPS)) for (const s of slugs) expect(insideFeature(s)).toBeDefined();
  });

  it("lights every tile under Everyone and filters the rest by audience, producers and songwriters together", () => {
    expect(INSIDE_FEATURES.every((f) => insideMatches(f, "all"))).toBe(true);
    const splits = insideFeature("splits")!;
    expect(insideMatches(splits, "producers")).toBe(true);
    expect(insideMatches(splits, "listeners")).toBe(false);
    expect(INSIDE_FILTERS.map((f) => f.key)).toEqual(["all", "listeners", "artists", "producers", "tastemakers"]);
  });

  it("reads its only two figures from lib/raaydrRates.ts and types no money, percentage or count", () => {
    const src = read("lib/inside.ts");
    const copy = src.slice(src.indexOf("export const INSIDE_FEATURES"));
    expect(copy).not.toMatch(/£\s?\d/);
    expect(copy).not.toMatch(/\d\s?%/);
    expect(INSIDE_FEATURES.find((f) => f.slug === "bring-people-in")!.headline).toContain("£1");
  });
});

describe("Inside RAAYDR copy", () => {
  const allText = JSON.stringify(INSIDE_FEATURES);
  it("has no dashes of any kind", () => {
    expect(allText).not.toMatch(/[\u2012\u2013\u2014\u2015]| - | -- /);
  });
  it("names no streaming service (row 9430)", () => {
    expect(allText).not.toMatch(/spotify|apple music|tidal|deezer|youtube|soundcloud|bandcamp|amazon/i);
  });
});

describe("Inside RAAYDR markup", () => {
  it("draws the tag on a feature that is not live and not on one that is", () => {
    expect(renderToStaticMarkup(<InsideFeature slug="signal" />)).toContain(LANDING_AFTER_LAUNCH);
    expect(renderToStaticMarkup(<InsideFeature slug="front-row" />)).not.toContain(LANDING_AFTER_LAUNCH);
  });

  it("links each feature to its own page and draws the signed off Must hear note and Cosign signature", () => {
    const html = renderToStaticMarkup(<InsideFeature slug="tastemakers" />);
    expect(html).toContain('href="/inside/tastemakers"');
    expect(html).toContain("M13.3 4c.8 2.2 4 2.8 4 6");
    expect(html).toContain("M4 15c3-1 4-8 7-8 2.5 0 1 7 4 7 1.4 0 2.6-1.3 5-3.6");
  });

  it("heads the page variant with an h1 and the stage and drop with h3", () => {
    expect(renderToStaticMarkup(<InsideFeature slug="splits" variant="page" headingLevel={1} />)).toMatch(/<h1[ >]/);
    expect(renderToStaticMarkup(<InsideFeature slug="splits" variant="drop" />)).toMatch(/<h3[ >]/);
  });

  it("mounts a drop with exactly the features its audience is mapped to", () => {
    const html = renderToStaticMarkup(<InsideDrop audience="tastemakers" />);
    expect(html).toContain('href="/inside/tastemakers"');
    expect(html).toContain('href="/inside/bring-people-in"');
    expect(html).not.toContain('href="/inside/splits"');
  });
});

describe("Inside RAAYDR is wired in", () => {
  it("is in the sitemap, the menu, the footer and the dark page list", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain("https://raaydr.com/inside");
    for (const f of INSIDE_FEATURES) expect(urls).toContain(`https://raaydr.com/inside/${f.slug}`);
    expect(read("components/site-v2/SiteNav.tsx")).toContain('href="/inside"');
    expect(read("components/site-v2/SiteFooter.tsx")).toContain('href="/inside"');
    expect(read("lib/darkPages.ts")).toContain('"/inside"');
  });

  it("puts the mosaic on the home page after the opening sections and before the Day One block, and one drop line on the audience page", () => {
    const home = read("components/site-v2/SiteHome.tsx");
    expect(home.indexOf("<Receipt")).toBeLessThan(home.indexOf("<InsideHome"));
    expect(home.indexOf("<InsideHome")).toBeLessThan(home.indexOf("<HomeJoin"));
    const aud = read("components/site-v2/audience/AudienceV2.tsx");
    expect(aud.match(/<InsideDrop /g)).toHaveLength(1);
  });

  it("has a page file for the hub and the feature route", () => {
    expect(readdirSync(join(root, "app", "inside"))).toEqual(expect.arrayContaining(["page.tsx", "[feature]"]));
  });
});
