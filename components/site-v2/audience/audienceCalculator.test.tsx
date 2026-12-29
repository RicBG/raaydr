import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./AudienceV2";
import { AUDIENCES, type AudienceKey } from "./audienceData";

/*
 * ROW 9235 (Ric, 12:20, 26 December): on /artists the earnings calculator comes straight after the top form's
 * About section and BEFORE "Meet the people who keep you on repeat" (`#fx`). Only the artist page has one.
 */

const order = (key: AudienceKey) => {
  const html = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />);
  return [...html.matchAll(/<section id="(\w+)"/g)].map((m) => m[1]);
};

describe("the artist page's section order (row 9235)", () => {
  it("runs hero, About with the form, calculator, details, then the live content (row 9237), marquee, join", () => {
    expect(order("artists")).toEqual(["ph", "pw", "money", "fx", "beat", "ex", "pledges", "proof", "plus", "mq3", "inside", "join", "end"]);
  });

  it("puts the calculator after the top form and before 'Meet the people who keep you on repeat'", () => {
    const html = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES.artists} />);
    const form = html.indexOf('id="join-top"');
    const calc = html.indexOf('id="money"');
    const meet = html.indexOf("Meet the people who keep you on repeat");
    expect(form).toBeGreaterThan(-1);
    expect(meet).toBeGreaterThan(-1);
    expect(form).toBeLessThan(calc);
    expect(calc).toBeLessThan(meet);
  });

  it("is the home calculator: no home only pieces, and its button goes to this page's own form", () => {
    const html = renderToStaticMarkup(<AudienceV2 audience={AUDIENCES.artists} />);
    const calc = html.slice(html.indexOf('id="money"'), html.indexOf('id="fx"'));
    expect(calc).not.toContain('class="bk"');
    expect(calc).not.toContain('class="dk"');
    expect(calc).toContain('href="#join-top"');
    expect(calc).not.toContain('href="/#join"');
  });

  it("is on no other audience page", () => {
    for (const key of ["listeners", "tastemakers", "producers", "songwriters"] as const) {
      expect(order(key)).not.toContain("money");
    }
  });
});
