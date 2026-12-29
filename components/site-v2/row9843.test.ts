import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/* ROW 9843, Ric's first pass on the live site (29 December 2026). One assertion per item that a stylesheet or a string can carry. */
const read = (p: string) => readFileSync(p, "utf8");

describe("row 9843: Ric's first pass on live raaydr.com", () => {
  it("item 1: the hero says 'Streaming is broken.' alone, then 'So we fixed it. Now everyone wins.', each sentence on its own line", () => {
    const home = read("components/site-v2/SiteHome.tsx");
    expect(home).toContain('text: "Streaming is broken."');
    expect(home).toContain('text: "So we fixed it. Now everyone wins."');
    expect(home).not.toContain("Streaming is broken, so we fixed it.");
    expect(read("components/site-v2/site-v2.css")).toContain("#hello .ln .sn{display:block}");
  });

  it("item 2: /artists' plain list dims its words until the row is lit, at the weight its own colour rule has", () => {
    const css = read("components/site-v2/audience/audience.css");
    expect(css).toContain(".sv2a #fx:not(.tr) dl.sl.arm>div:not(.lit) dd{color:rgba(220,216,226,.34)}");
    expect(css).toContain(".sv2a #fx:not(.tr) dl.sl.arm>div:not(.lit) dt{color:rgba(245,242,236,.4)}");
  });

  it("item 3: the Follow blocks (footer on every page including home, and About) ask 'Are you on it already?' over the links, and YouTube is in the header", () => {
    expect(read("components/site-v2/SiteFooter.tsx")).toContain("Are you on it already?");
    expect(read("components/AboutContent.tsx")).toContain("Are you on it already?");
    expect(read("lib/socials.ts")).toContain('label: "YouTube"');
    expect(read("components/site-v2/SiteNav.tsx")).toContain("socialAccounts.map");
    expect(read("components/site-v2/SiteFooter.tsx")).not.toMatch(/[\u2012-\u2015]/);
  });

  it("item 4: the desktop page change is one reveal, and a touch phone still gets no view transition", () => {
    const css = read("app/globals.css");
    expect(css).toContain("clip-path: inset(100% 0 0 0)");
    expect(css).toMatch(/::view-transition-new\(root\)\s*\{\s*mix-blend-mode: normal;\s*animation: route-in 400ms/);
    expect(read("components/RouteTransition.tsx")).toContain('default={phone ? "none" : "auto"}');
  });
});
