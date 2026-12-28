import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./audience/AudienceV2";
import HomeJoin from "./HomeJoin";
import { AUDIENCES, type AudienceKey } from "./audience/audienceData";

/* Row 9591 (Ric, 28 December, 15:29 to 15:47): the audience page notes. One file so a later change cannot quietly undo one. */
const root = join(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const css = read("components/site-v2/audience/audience.css");
const KEYS: AudienceKey[] = ["listeners", "artists", "producers", "songwriters", "tastemakers"];
const render = (k: AudienceKey) => renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[k]} />);

describe("row 9591 item 6: the Must hear stamp draws the signed off note with sparkle", () => {
  const html = render("tastemakers");
  it("carries option P's path data and not the radar mark", () => {
    const stamp = html.slice(html.indexOf('class="stamp"'), html.indexOf("by you"));
    expect(stamp).toContain('class="mh"');
    for (const d of ['cx="10.5" cy="16.5" r="2.8"', "M13.3 16.5V4", "M13.3 4c.8 2.2 4 2.8 4 6", "M5 4.5v2.4M3.8 5.7h2.4", "M19.5 13.5v2.4M18.3 14.7h2.4"]) expect(stamp).toContain(d);
    expect(stamp).not.toContain("mark.svg");
  });
});

describe("row 9591 item 7 and 10: the what you get list is scroll lit with lines between rows, on all five pages", () => {
  it("every page draws its list as a `sl` description list with numbered rows", () => {
    for (const k of KEYS) {
      const html = render(k);
      const sec = html.slice(html.indexOf('id="fx"'), html.indexOf("</section>", html.indexOf('id="fx"')));
      expect(sec).toContain('class="sl"');
      expect(sec.match(/<i aria-hidden="true">\/\/ 0\d<\/i>/g)?.length).toBe(AUDIENCES[k].fx.items.length);
    }
  });
  it("is finished by default and dimmed only once script arms it, rows above stay lit, reduced motion leaves all lit", () => {
    expect(css).toMatch(/dl\.sl dt i\{[^}]*background:var\(--c\)/);
    expect(css).toMatch(/dl\.sl\.arm>div:not\(\.lit\) dt span\{background-size:0% 100%\}/);
    expect(css).toMatch(/dl\.sl\.arm>div:not\(\.lit\) dd\{color:/);
    expect(read("components/site-v2/audience/motion.ts")).toMatch(/if \(!el \|\| calm\(\)/);
  });
  it("draws the thin line between rows on the tape rows, as /artists does", () => {
    expect(css).toMatch(/\.sv2a \.tr dl>div\{[^}]*border-top:1px solid rgba\(255,255,255,\.22\)/);
    expect(css).toMatch(/\.sv2a #fx:not\(\.tr\) dl>div\{[^}]*border-top:1px solid rgba\(255,255,255,\.22\)/);
  });
});

describe("row 9591 item 8: the listeners page does not talk about switching", () => {
  it("says what you get on RAAYDR and drops Try it first", () => {
    const l = AUDIENCES.listeners.fx;
    expect(l.heading).toBe("What you get on RAAYDR.");
    expect(l.items.some(([t]) => t === "Try it first")).toBe(false);
    for (const k of KEYS) expect(render(k).replace(/<[^>]+>/g, " ")).not.toMatch(/\bswitch/i);
  });
});

describe("row 9591 item 9: the Day One heading and line sit in one solid black box", () => {
  it("wraps the heading and the line together, on the audience pages and the home page", () => {
    for (const k of KEYS) expect(render(k)).toMatch(/<div class="jbox"><h2[^>]*>[^<]+<\/h2><p class="pr">/);
    expect(renderToStaticMarkup(<HomeJoin />)).toMatch(/<div class="jbox"><h2>Be a Day One\.<\/h2><p class="pr">/);
    expect(css).toMatch(/#join \.jbox\{[^}]*background:#000/);
  });
});

describe("row 9591 item 11: no gradient on any money figure", () => {
  it("fills the big figure solid in the audience colour on every calculator", () => {
    expect(css).toMatch(/\.sv2a main #ex \.r\.tot b\{background:none;[^}]*color:var\(--c\)/);
    expect(css).toMatch(/\.sv2a\.sv2u #ex \.rtot b,\.sv2a\.sv2u\.sv2art #ex \.rtot b\{background:none;[^}]*color:var\(--c\)/);
  });
});
