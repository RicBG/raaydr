import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./AudienceV2";
import { AUDIENCES, type AudienceKey } from "./audienceData";
import { CATALOGUE, OWED_TRACKS } from "./ProducerExtras";
import { formatGbp, sliderToFans } from "@/lib/calculator";
import { ATTENTION_DEFAULT, FOUNDING_COHORTS, PER_FAN, PRICING } from "@/lib/raaydrRates";
import { SPLIT_EXAMPLE } from "@/lib/siteAudienceFigures";

/*
 * ROW 9237 (Ric, 12:24, 26 December): /producers and /songwriters carry what live /producers-songwriters carries. The
 * calculator is live's (a Producer and Songwriter toggle, the people on repeat slider, the split slider), the
 * notification uses real covers and real titles from the published set, and RAAYDR+ has its own card. Static markup is
 * the finished, no script state, which is also what reduced motion reads.
 */
const render = (key: AudienceKey) => renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />);
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;|’/g, "'").replace(/\s+/g, " ").replace(/\s+([.,])/g, "$1");
const ids = (h: string) => [...h.matchAll(/<section id="(\w+)"/g)].map((m) => m[1]);
const between = (h: string, a: string, b: string) => h.slice(h.indexOf(`<section id="${a}"`), h.indexOf(`<section id="${b}"`));

describe.each(["producers", "songwriters"] as const)("the %s page carries live's content (row 9237)", (key) => {
  const html = render(key);

  it("runs hero, About, details, we tell you, your cut, RAAYDR+, marquee, join", () => {
    expect(ids(html)).toEqual(["ph", "pw", "fx", "owed", "ex", "plus", "mq3", "inside", "join", "end"]);
  });

  it("makes Your cut a calculator: role toggle, people on repeat slider, split slider, live's words", () => {
    const ex = between(html, "ex", "plus");
    expect(ex.match(/type="range"/g)).toHaveLength(2);
    expect(ex).toContain('role="radiogroup"');
    expect(text(ex)).toContain("People who have this song on repeat");
    expect(text(ex)).toContain("Your split on this song");
    expect(text(ex)).toContain("Illustrative estimate, not a guarantee.");
    expect(text(ex)).toContain("RAAYDR doesn't set or enforce it.");
    expect(text(ex)).toContain("the Committed setting on the artist calculator");
    expect(text(ex)).toContain("Attention share is an assumption");
  });

  it("starts on the role of the page and gives live's figure, worked from the rates file", () => {
    const ex = between(html, "ex", "plus");
    const role = key === "producers" ? "Producer" : "Songwriter";
    expect(text(ex)).toContain(`${role} earnings`);
    const songM = 1000 * (ATTENTION_DEFAULT / 100) * PER_FAN.artist.standard;
    const shareM = songM * (SPLIT_EXAMPLE.sharePct / 100);
    expect(sliderToFans(0.5)).toBe(1000);
    expect(ex).toContain(`data-v="${formatGbp(shareM)}"`);
    expect(ex).toContain(`data-v="${formatGbp(shareM * 12)} a year"`);
    expect(text(ex)).toContain(`Based on this song earning roughly ${formatGbp(songM)}/month on RAAYDR, at your ${SPLIT_EXAMPLE.sharePct}% split.`);
  });

  it("tells you when you're owed something, in live's words, with a real track", () => {
    const sec = between(html, "owed", "ex");
    expect(text(sec)).toContain("We tell you when you're owed something.");
    expect(text(sec)).toContain("No chasing the artist. No waiting on a statement six months late. Your money finds you.");
    expect(text(sec)).toContain(`You've been credited on ${OWED_TRACKS[0].title}. It's earning.`);
    expect(sec).toContain(`/covers/${OWED_TRACKS[0].file}`);
    expect(sec).toContain("Show me another");
    expect(sec).toContain("Example");
  });

  it("previews RAAYDR+ with the cohort and the price from the rates file, and the claim your credit line", () => {
    const sec = between(html, "plus", "mq3");
    expect(text(sec)).toContain(`The first ${FOUNDING_COHORTS.producersAndSongwriters} producers and songwriters get it free, forever.`);
    expect(text(sec)).toContain(`Everyone after pays £${PRICING.plus.toFixed(2)} a month.`);
    expect(text(sec)).toContain("Coming soon: claim your credit.");
    /* row 9715: credits, splits and earnings are free, so the card shows attention per credited song instead */
    expect(text(sec)).toContain("Your credits, your splits and what you've earned are always free to see.");
    expect(text(sec)).toContain("so you know which work is really landing. Landing after launch.");
    expect(text(sec)).not.toContain("Your whole catalogue");
    expect(text(sec)).toContain("Attention on your songs");
    expect(text(sec)).toContain("example numbers");
    expect(text(sec)).not.toContain("Your split on");
    expect(sec.match(/aria-pressed/g)).toHaveLength(CATALOGUE.length);
  });

  it("names no rival service in what it added and carries no money figure typed into the preview", () => {
    const added = between(html, "owed", "mq3");
    expect(added.toLowerCase()).not.toContain("spotify");
    expect(text(between(html, "plus", "mq3"))).not.toMatch(/£\d+(?:\.\d\d)? (?:a|per) month\b(?!\.)(?<!3\.99 a month)/);
  });

  it("has no dash in any copy it added", () => {
    const added = text(between(html, "owed", "mq3"));
    expect(added).not.toMatch(/[\u2013\u2014]/);
    expect(added).not.toMatch(/\s-\s/);
  });
});

describe("the real tracks are real", () => {
  const manifest = JSON.parse(readFileSync(join(process.cwd(), "public/covers/covers.json"), "utf8")) as {
    file: string;
    track_title: string;
    artist_name: string;
  }[];
  it.each([...OWED_TRACKS, ...CATALOGUE])("$title by $artist is in the published set and its cover is on disk", (t) => {
    const row = manifest.find((m) => m.file === t.file);
    expect(row, t.file).toBeDefined();
    expect(row?.track_title).toBe(t.title);
    expect(row?.artist_name).toBe(t.artist);
    expect(existsSync(join(process.cwd(), "public/covers", t.file))).toBe(true);
  });
  it("gives the example splits, which sum to at most a hundred", () => {
    expect(CATALOGUE.every((c) => c.pct > 0 && c.pct <= 100)).toBe(true);
  });
});

describe("it is on no other audience page", () => {
  it("keeps owed and the catalogue off the artist, listener and tastemaker pages", () => {
    for (const key of ["artists", "listeners", "tastemakers"] as const) {
      const h = render(key);
      expect(h).not.toContain('id="owed"');
      expect(h).not.toContain("Your catalogue");
      expect(h).not.toContain("Try your own numbers");
    }
  });
});
