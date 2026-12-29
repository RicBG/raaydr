import { readFileSync } from "node:fs";
import { join } from "node:path";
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
    expect(sec).toContain("Side A");
    for (const p of PLEDGES) {
      expect(sec).toContain(p.title.replace(/'/g, "&#x27;"));
    }
    expect(PLEDGES.map((p) => p.title)).toEqual(
      expect.arrayContaining(["Uploading is free.", "The artist money always moves."]),
    );
  });

  it("shows two crowds side by side, the same bar and the same pay, and Ric's line: read, not operated, no pound figure (row 9331 item 5)", () => {
    const sec = html.slice(html.indexOf('id="proof"'), html.indexOf('id="plus"'));
    expect(sec).toContain("Streams are not what pays.");
    expect(text).toContain("all of the artist money from their subscription goes to you");
    expect(sec.toLowerCase()).not.toContain("lion");
    expect(sec).toContain("It is attention, not streams.");
    /* the two crowds, in Ric's own words, side by side */
    expect(sec).toContain("Crowd A");
    expect(sec).toContain("Crowd B");
    expect(sec.match(/1,000 fans who each played you/g)).toHaveLength(2);
    expect(sec).toContain("<b>once</b> and listened to nobody else all month");
    expect(sec).toContain("<b>10,000 times</b> and listened to nobody else all month");
    expect(sec.match(/All yours/g)).toHaveLength(2);
    expect(sec).toContain("Same bar.");
    expect(sec).toContain("Same pay.");
    expect(sec).toContain("It’s not the number of plays. It’s how much of their listening is you.");
    /* the third, smaller note: a fan who listens to others more gives only their share */
    expect(sec).toContain("listens to other artists more gives you only their share");
    expect(sec).toContain("Everyone else");
    expect(sec).not.toContain("An example, to show the idea");
    for (const control of ["<button", "<input", 'role="radio"', 'type="range"', "<select"]) expect(sec).not.toContain(control);
    expect(sec).not.toContain("£");
    expect(sec).not.toContain("$");
    expect(sec).not.toContain(`${PER_FAN.artist.standard.toFixed(2)}`);
    /* no dashes of any kind in the copy */
    expect(sec).not.toMatch(/[\u2012\u2013\u2014\u2015]| - /);
  });

  it("previews RAAYDR+ with the price from the rates file, the words of row 9714 and an example of what it does (row 9715)", () => {
    const sec = html.slice(html.indexOf('id="plus"'), html.indexOf('id="mq3"'));
    expect(sec).toContain(`£${PRICING.plus.toFixed(2)} a month`);
    expect(text).toContain("Your plays, your earnings and where your fans are stay free for every artist.");
    expect(text).toContain("which songs are growing, and when your own fans are most likely to be listening on release day. Landing after launch.");
    expect(sec).not.toContain("studio drop-ins");
    expect(sec).not.toContain("Coming soon</b>");
    /* fans by city is free, so it cannot sit on the RAAYDR+ card, and nothing here sells messaging */
    expect(sec).not.toContain("Your fans by city");
    expect(sec).not.toMatch(/Message the|message the ones/i);
    expect(sec).toContain("Your songs, this month");
    expect(sec).toContain("Growing");
    expect(sec).toContain("Fading");
    expect(sec).toContain("example numbers");
  });

  it("is the old type moment on the new background, the tape inlay and the black RAAYDR+ moment (rows 9250 and 9285)", () => {
    /* note A: the pinboard (`tp`, the tape strips, the hand-written band) is gone and the layout of 272f78c is back */
    expect(html).not.toContain('class="tp"');
    expect(html).not.toContain('class="bg2"');
    expect(html).toContain('class="bl"');
    expect(html).toContain('class="bw" data-k');
    /* note C: the promises are an inlay, not a signed page */
    expect(html).toContain('class="jc"');
    expect(html).not.toContain('class="pg');
    expect(html).not.toContain("signed,");
    expect(html).toContain('id="dp2"');
    expect(html).toContain("sv2art");
  });

  it("holds the new background: the beat is transparent over the grain, as the other pale sections are (row 9285 note A)", () => {
    const css = readFileSync(join(__dirname, "audience.css"), "utf8");
    expect(css).toMatch(/\.sv2a\.sv2u\.sv2art #beat[^{]*\{background:transparent\}/);
    expect(css).not.toContain(".sv2art #beat .tp");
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
