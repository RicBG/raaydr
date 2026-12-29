import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "./audience/AudienceV2";
import HomeJoin from "./HomeJoin";
import { AUDIENCES, type AudienceKey } from "./audience/audienceData";

/* Row 9786 (Ric, 29 December 11:59): one call to action box, one token, and the seat grid inside its own section. */
const root = join(import.meta.dirname, "..", "..");
const css = readFileSync(join(root, "components/site-v2/audience/audience.css"), "utf8");
const KEYS: AudienceKey[] = ["listeners", "artists", "producers", "songwriters", "tastemakers"];
const render = (k: AudienceKey) => renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[k]} />);

/** The markup of the closing block, from its opening `jbox` to the end of the `pin` it sits in. */
function jbox(html: string) {
  const at = html.indexOf('<div class="jbox">');
  return html.slice(at, html.indexOf("</section>", at));
}

describe("row 9786 part B: the closing call to action is ONE box", () => {
  it("holds the heading, the line, the action and the small line inside `.jbox`, on every audience page and the home page", () => {
    for (const k of KEYS) {
      const html = jbox(render(k));
      const action = html.search(/class="(jf|ja)"/);
      expect(action, k).toBeGreaterThan(html.indexOf('class="pr"'));
      // still inside the box when the action starts: the only `div` open is `.jbox` itself
      const before = html.slice(0, action);
      expect((before.match(/<div/g) ?? []).length - (before.match(/<\/div>/g) ?? []).length, k).toBe(2);
    }
    const home = jbox(renderToStaticMarkup(<HomeJoin />));
    expect(home.search(/class="jf"/)).toBeGreaterThan(home.indexOf('class="pr"'));
  });

  it("puts the Apply button above the small line on the three apply pages", () => {
    for (const k of ["producers", "songwriters", "tastemakers"] as AudienceKey[]) {
      const html = jbox(render(k));
      expect(html.indexOf("sbtn"), k).toBeGreaterThan(-1);
      expect(html.indexOf("sbtn"), k).toBeLessThan(html.indexOf('class="jn"'));
    }
  });

  it("styles the box from the one token, and no other box in the block carries its own fill", () => {
    expect(css).toMatch(/:root\{--cta-box:rgba\(10,8,16,\.92\)\}/);
    expect(css).toMatch(/#join \.jbox\{[^}]*background:var\(--cta-box\)/);
    expect(css).toMatch(/#join \.jn\{[^}]*background:var\(--cta-box\)/);
    expect(css).toMatch(/#join \.jbox \.jn\{[^}]*background:none/);
    expect(css).toMatch(/#join \.jbox \.jf\{background:none/);
  });
});

describe("row 9786 part A: the seat grid stays inside its section", () => {
  it("is sized to the screen and leaves a clear gap above the marquee bands", () => {
    expect(css).toMatch(/#seats \.sg\{max-width:clamp\(300px,calc\(100svh - 240px\),560px\)\}/);
    expect(css).toMatch(/#seats:has\(\+ \.mqb\)\{padding-bottom:calc\(var\(--mqp\) \+ clamp\(32px,5vw,80px\)\)!important\}/);
  });
});
