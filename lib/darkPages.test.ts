import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isDarkPath } from "./darkPages";

const read = (p: string) => readFileSync(p, "utf8");

describe("the dark inner pages (row 9331 items 3 and 4)", () => {
  it("are About, The Pulse, every post and the text pages (row 9343), and nothing else", () => {
    for (const p of ["/about", "/pulse", "/pulse/a-post", "/help", "/contact", "/terms", "/privacy", "/cookies", "/website-terms", "/terms/", "/tools/streaming-royalty-calculator", "/tools/referral-calculator"]) {
      expect(isDarkPath(p), p).toBe(true);
    }
    for (const p of ["/", "/artists", "/tools/other", "/pulsefoo", "/aboutus", "/terms/x", null, undefined, ""]) {
      expect(isDarkPath(p)).toBe(false);
    }
  });

  it("are marked `dk` by the page itself, so the page and the nav cannot disagree", () => {
    expect(read("components/AboutContent.tsx")).toContain("v2p dk");
    expect(read("app/pulse/page.tsx")).toContain('className="v2p dk"');
    expect(read("app/pulse/[slug]/page.tsx")).toContain("v2p dk");
    /* row 9343: the legal and help pages share one layout, and Contact is its own page */
    expect(read("components/LegalDocument.tsx")).toContain("v2p dk");
    expect(read("app/contact/page.tsx")).toContain("v2p dk");
    expect(read("components/site-v2/PageNavShell.tsx")).toContain("isDarkPath");
  });

  /* this rule was once lost by an edit that truncated the stylesheet: the pages went back to bone with every test green */
  it("move the page's tokens to black in the stylesheet, and paint the root", () => {
    const css = read("components/site-v2/page-v2.css");
    expect(css).toMatch(/main\.v2p\.dk\s*\{[^}]*--canvas:#0b0a10[^}]*--ink:#f5f2ec/);
    expect(css).toMatch(/html:has\(main\.dk\),body:has\(main\.dk\)\{background:#0b0a10\}/);
  });
});

describe("no tape strips are left (row 9331 item 2)", () => {
  it("has no tape strip class or tape colour in the pages' markup or styles", () => {
    const files = [
      "components/site-v2/shared/pages.css",
      "components/site-v2/audience/audience.css",
      "app/about/about.module.css",
      "components/site-v2/shared/PageHero.tsx",
      "components/site-v2/shared/PageJoin.tsx",
      "components/site-v2/shared/WrittenPage.tsx",
      "components/AboutPeople.tsx",
      "components/AboutContent.tsx",
    ];
    for (const f of files) {
      const src = read(f);
      expect(src, f).not.toMatch(/ph2t|pjx|slipTape|className="tpa|\.tpa|eadfb9|234,223,185/);
    }
  });

  it("keeps the J-card", () => {
    expect(read("components/site-v2/shared/TapeInlay.tsx")).toContain("jc-side");
  });
});
