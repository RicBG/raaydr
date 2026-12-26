import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./AudienceV2";
import { AUDIENCES } from "./audienceData";
import { PLEDGES, PLEDGE_ANCHOR } from "@/lib/pledges";
import { PER_FAN, PRICING } from "@/lib/raaydrRates";

/*
 * ROW 9237 (Ric, 12:24, 26 December): /artists carries what live /artists carries. These pin the words that were on
 * live and missing from the first port, that the figures come from the rates files, and that the page names no rival
 * service (the site v2 rule). Static markup is the finished, no script state, which is what reduced motion reads too.
 */
const html = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES.artists} />);
const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");

describe("the artist page carries live's content (row 9237)", () => {
  it("has the type moment, with live's own lines and no stray dashes", () => {
    for (const line of [
      "You didn’t sign up to be a content creator.",
      "Post more.",
      "Dance more.",
      "Do TikTok.",
      "Do Instagram.",
      "Everything except make music.",
      "Because making music stopped paying.",
      "RAAYDR pays for the music. Not the marketing.",
    ]) {
      expect(text).toContain(line);
    }
  });

  it("adds Splits built in, No label required and Traceable to Details", () => {
    const details = html.slice(html.indexOf('id="fx"'), html.indexOf('id="beat"'));
    for (const term of ["No label required", "Splits built in", "Traceable, monthly"]) expect(details).toContain(term);
  });

  it("makes Bring your fans a slider with £, $ and € (the figure from the referral rule)", () => {
    const ex = html.slice(html.indexOf('id="ex"'), html.indexOf(`id="${PLEDGE_ANCHOR}"`));
    expect(ex).toContain('type="range"');
    expect(ex).toContain('data-testid="referral-monthly"');
    expect(ex).toContain("£1 a month");
    expect(ex).toContain("$1 a month");
    expect(ex).toContain("€1 a month");
    expect(ex).toContain("£200");
  });

  it("shows all four pledges, word for word, under the id the home page links to", () => {
    const sec = html.slice(html.indexOf(`id="${PLEDGE_ANCHOR}"`), html.indexOf('id="proof"'));
    expect(sec).toContain("We put it in writing. So we can’t take it back.");
    for (const p of PLEDGES) {
      expect(sec).toContain(p.title.replace(/'/g, "&#x27;"));
    }
    expect(PLEDGES.map((p) => p.title)).toEqual(
      expect.arrayContaining(["Uploading is free.", "The artist money always moves."]),
    );
  });

  it("proves streams do not pay with one fan and one month, shares only, and no money figure (row 9250 point 6)", () => {
    const sec = html.slice(html.indexOf('id="proof"'), html.indexOf('id="plus"'));
    expect(sec).toContain("Streams are not what pays.");
    expect(sec).toContain("It is arithmetic.");
    expect(sec).toContain("One fan, one month");
    expect(sec).toContain("Plays you 1,000 times");
    expect(sec).toContain("12%");
    expect(sec).not.toContain("£");
    expect(sec).not.toContain(`${PER_FAN.artist.standard.toFixed(2)}`);
  });

  it("previews RAAYDR+ with the price from the rates file and the studio drop-ins line", () => {
    const sec = html.slice(html.indexOf('id="plus"'), html.indexOf('id="mq3"'));
    expect(sec).toContain(`£${PRICING.plus.toFixed(2)} a month`);
    expect(sec).toContain("Coming soon: live studio drop-ins.");
    expect(sec).not.toContain("Coming soon</b>");
    expect(sec).toContain("Your fans by city");
    expect(sec).toContain("example numbers");
  });

  it("is the pinboard, the signed page and the black RAAYDR+ moment, with the brand pieces in place (row 9250)", () => {
    expect(html).toContain('class="tp"');
    expect(html).toContain('class="bw"');
    expect(html).toContain('class="pg');
    expect(html).toContain('id="dp2"');
    expect(html).toContain("sv2art");
  });

  it("names no rival service in anything this row added (the FAQ below is row 9194's, live's own words)", () => {
    const added = html.slice(html.indexOf('id="beat"'), html.indexOf('id="mq3"')) + html.slice(html.indexOf('id="fx"'), html.indexOf('id="beat"'));
    expect(added.toLowerCase()).not.toContain("spotify");
  });

  it("is on no other audience page", () => {
    for (const key of ["listeners", "tastemakers", "producers", "songwriters"] as const) {
      const other = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />);
      /* `plus` is the producers' and songwriters' RAAYDR+ too (their own card, row 9237), so it is only checked off the other two */
      const ids = key === "producers" || key === "songwriters" ? ["beat", "pledges", "proof"] : ["beat", "pledges", "proof", "plus"];
      for (const id of ids) expect(other).not.toContain(`id="${id}"`);
    }
  });
});
