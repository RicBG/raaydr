import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..", "..");
const css = readFileSync(join(root, "components/site-v2/site-v2.css"), "utf8");
const home = readFileSync(join(root, "components/site-v2/SiteHome.tsx"), "utf8");

/*
 * ROW 9430 fix 2: the hero words are painted from the first frame so the browser counts them (LCP), and a black cover `#cv` sits
 * between them and the opening. The opening is transparent, so without the cover the words show through it (checked on frames).
 */
describe("the hero is painted under the opening, not hidden until it ends", () => {
  it("does not hide the hero words with opacity or visibility", () => {
    expect(css).not.toMatch(/#hello \.in\s*\{[^}]*(opacity:\s*0|visibility:\s*hidden)/);
  });

  it("covers them with #cv, under the opening (z-index 90) and gone with `.land` (the mark has landed) or `.skip`", () => {
    expect(css).toMatch(/#cv\s*\{[^}]*position:fixed[^}]*z-index:89/);
    expect(css).toMatch(/&\.land #cv\s*\{\s*opacity:0\s*\}/);
    expect(css).toMatch(/&\.skip #cv\s*\{\s*display:none\s*\}/);
    expect(css).toMatch(/#op\{[^}]*z-index:90/);
    expect(home).toContain('<div id="cv" aria-hidden="true" />');
  });

  it("keeps the 9 second safety timer", () => {
    expect(home).toContain("window.setTimeout(go, 9000)");
  });
});
