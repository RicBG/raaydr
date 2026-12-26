import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LEGAL_LINKS } from "@/lib/legalChrome";

const read = (p: string) => readFileSync(join(import.meta.dirname, "..", "..", p), "utf8");

/* Row 9077: every page of today's site is reachable from the new navigation and footer, and Contact is new. */
describe("the new navigation and footer reach every page", () => {
  const footer = read("components/site-v2/SiteFooter.tsx");
  const nav = read("components/site-v2/SiteNav.tsx");

  it("lists the Pulse, About, Help, Contact and both free tools in the footer", () => {
    for (const href of [
      "/pulse",
      "/about",
      "/help",
      "/contact",
      "/tools/streaming-royalty-calculator",
      "/tools/referral-calculator",
    ]) {
      expect(footer).toContain(`href="${href}"`);
    }
  });

  it("gets the four legal pages from the one list the old footer used", () => {
    expect(footer).toContain("LEGAL_LINKS");
    expect(LEGAL_LINKS.map((l) => l.href).sort()).toEqual(["/cookies", "/privacy", "/terms", "/website-terms"]);
  });

  it("puts the Pulse and About in the navigation, and Contact in the phone menu", () => {
    expect(nav).toContain('href="/pulse"');
    expect(nav).toContain('href="/about"');
    expect(nav).toContain('href="/contact"');
  });
});

/* The only address that has been checked is help@raaydr.com (content/help.md); the contact page must not invent another. */
describe("the contact page", () => {
  it("names help@raaydr.com and no other raaydr.com address", () => {
    const page = read("app/contact/page.tsx");
    const found = new Set(page.match(/[a-z0-9._-]+@raaydr\.com/gi));
    expect([...found]).toEqual(["help@raaydr.com"]);
  });

  it("has no form, because a form needs a send route that is not this page's to build", () => {
    expect(read("app/contact/page.tsx")).not.toMatch(/<form[\s>]/);
  });
});
