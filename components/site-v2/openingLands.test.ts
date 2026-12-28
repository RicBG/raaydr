import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..", "..");
const css = readFileSync(join(root, "components/site-v2/site-v2.css"), "utf8");
const home = readFileSync(join(root, "components/site-v2/SiteHome.tsx"), "utf8");
const opening = readFileSync(join(root, "public/site-v2/opening.html"), "utf8");

/*
 * ROW 9464: on a phone the opening must land on the hero's own mark before the words come in, and the box it lands on is read from the
 * real hero, not remembered. The real proof is `docs/decisions/assets/2026-12-28-9464/landing-check.js` (WebKit, phone profiles). These
 * pin the wiring so a later edit cannot quietly take it out: the two sides have to keep agreeing on the message names.
 */
describe("the opening lands on the hero's mark, and the words wait for it on a phone", () => {
  it("the opening says when it is ready and when its mark has landed, and the page listens for both", () => {
    expect(opening).toContain("parent.postMessage('rd:ready','*')");
    expect(opening).toContain("parent.postMessage('rd:landed','*')");
    expect(home).toContain('e.data === "rd:ready"');
    expect(home).toContain('e.data === "rd:landed"');
  });

  it("the cover lifts with `.land`, which on a phone is only added by the landing (or the handover), not by the bloom", () => {
    expect(css).toMatch(/&\.land #cv\s*\{\s*opacity:0\s*\}/);
    expect(css).not.toMatch(/&\.lit #cv/);
    expect(home).toMatch(/if \(!ph\) root\.classList\.add\("land"\)/);
  });

  it("the target is read off the real hero and re-sent whenever it moves, not posted once", () => {
    expect(home).toContain("const sendTarget =");
    expect(home).toContain("lgoWord.getBoundingClientRect()");
    expect(home).toContain("requestAnimationFrame(watch)");
    expect(home).toContain("document.fonts.load('600 1em Clash')");
  });

  it("a target that arrives after the piece has finished redraws the last frame, and a resize does not restart an embedded opening", () => {
    expect(opening).toContain("if(self.fin)draw(END())");
    expect(opening).toContain("parent!==self");
  });
  /* ROW 9500: on a phone the lockup's centre is 27% of the small viewport height down, and the share is of svh so the toolbars cannot move it */
  it("on a phone the lockup centre sits at 27% of svh, never lower than the spot above the headline", () => {
    expect(home).toContain("100svh");
    expect(home).toContain("svhProbe.offsetHeight || H");
    expect(home).toContain("top = Math.min(flush, Math.max(nb + 8 + heightAt(lw) / 2, svh * 0.27))");
    expect(home).toContain("svhProbe.remove()");
  });
});
