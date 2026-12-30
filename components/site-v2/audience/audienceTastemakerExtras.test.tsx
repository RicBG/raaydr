import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./AudienceV2";
import { AUDIENCES, type AudienceKey } from "./audienceData";
import { TASTEMAKER_DAY_ONE_PLACES } from "@/lib/siteAudienceFigures";

/*
 * ROW 9237 (Ric, 12:24, 26 December): /tastemakers carries live's three numbered points, "No one can buy their way onto
 * your list" and "100 Day One tastemaker places". Static markup is the finished, no script state.
 */
const render = (key: AudienceKey) => renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />);
const html = render("tastemakers");
const ids = (h: string) => [...h.matchAll(/<section id="(\w+)"/g)].map((m) => m[1]);
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("the tastemaker page carries live's content (row 9237)", () => {
  it("runs hero, About, details, the three points, no one can buy, the worked example, the places, marquee, join", () => {
    expect(ids(html)).toEqual(["ph", "pw", "fx", "tp", "nobuy", "people", "ex", "seats", "mq3", "join", "end"]);
  });

  it("has live's three points in live's words", () => {
    const t = text(html.slice(html.indexOf('id="tp"'), html.indexOf('id="nobuy"')));
    for (const s of [
      "Not follower counts. Not industry connections. Ears.",
      "A ringfenced fund.",
      "carved out before anything else",
      "Reputation that compounds.",
      "Every early call you get right builds a track record everyone can see.",
      "Real influence.",
      "No playlist payola.",
    ]) {
      expect(t).toContain(s);
    }
  });

  it("row 9651 item D: the points are the same tape rows as 'Three things you do' and the other pages, not a one off sheet", () => {
    const fx = html.slice(html.indexOf('id="fx"'), html.indexOf('id="tp"'));
    const tp = html.slice(html.indexOf('id="tp"'), html.indexOf('id="nobuy"'));
    for (const sec of [fx, tp]) {
      expect(sec).toContain("solid tr");
      expect(sec).toContain('<dl class="sl">');
      expect(sec).toMatch(/<dt><i aria-hidden="true">\/\/ 01<\/i><span>/);
    }
    expect(tp).toContain('aria-labelledby="tp-h"');
    expect(tp).toContain('id="tp-h"');
    const css = readFileSync(join(import.meta.dirname, "audience.css"), "utf8");
    expect(css).toContain(".sv2a.sv2u #fx+#tp{padding-top:0}");
  });

  it("has the bold line and live's body under it", () => {
    const t = text(html.slice(html.indexOf('id="nobuy"'), html.indexOf('id="ex"')));
    expect(t).toContain("No one can buy their way onto your list.");
    expect(t).toContain("Every pick public, every track record visible.");
    expect(t).toContain("Time to do it somewhere that pays.");
  });

  it("draws one open seat per place and no count, the places read from the figures file, with 'nothing comes back to us'", () => {
    const sec = html.slice(html.indexOf('id="seats"'), html.indexOf('id="mq3"'));
    expect(TASTEMAKER_DAY_ONE_PLACES).toBe(100);
    expect(sec.match(/<i style="--i:\d+"><\/i>/g)).toHaveLength(TASTEMAKER_DAY_ONE_PLACES);
    expect(sec).not.toContain("data-seat-count");
    expect(sec).not.toContain('class="on"');
    expect(text(sec)).not.toMatch(/\bof\s+100\b/i);
    expect(text(sec)).toContain(`${TASTEMAKER_DAY_ONE_PLACES} Day One tastemaker places.`);
    expect(text(sec)).toContain("Nothing comes back to us.");
    expect(text(sec)).toContain("It never comes back to us.");
  });

  it("row 9591 item 12: the seats animation is illustrative only, CSS only and calm under reduced motion", () => {
    const css = readFileSync(join(import.meta.dirname, "audience.css"), "utf8");
    expect(css).toMatch(/@media\(prefers-reduced-motion:no-preference\)\{\s*\.sv2a\.sv2u #seats \.st i\{animation:seatTake/);
    expect(css).toContain("@keyframes seatTake");
    const sec = html.slice(html.indexOf('id="seats"'), html.indexOf('id="mq3"'));
    expect(sec).not.toMatch(/data-|aria-live|<img|<canvas/);
  });

  it("names no rival service in what it added and is on no other page", () => {
    const added = html.slice(html.indexOf('id="tp"'), html.indexOf('id="ex"')) + html.slice(html.indexOf('id="seats"'), html.indexOf('id="mq3"'));
    expect(added.toLowerCase()).not.toContain("spotify");
    for (const key of ["listeners", "artists", "producers", "songwriters"] as const) {
      const other = render(key);
      for (const id of ["tp", "nobuy", "seats"]) expect(other).not.toContain(`<section id="${id}"`);
    }
  });
});
