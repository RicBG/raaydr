import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { platformSubscribeUrl } from "./siteConfig";

/*
 * THE SUBSCRIBE DOOR IN THE NAV (rows 9583 and 9586, Ric 28 December). The app's "Want the rest?" link opens this site and the only account link
 * was Log in, which lands a listener on Discover. On site v2 the door is a line under the hero's small print, a line in the open menu and a footer link (row 9808).
 */
const read = (p: string) => readFileSync(join(import.meta.dirname, "..", p), "utf8");

describe("the Subscribe door", () => {
  it("goes to the platform's /subscription page with the app_return UTMs", () => {
    const u = new URL(platformSubscribeUrl);
    expect(u.origin).toBe("https://app.raaydr.com");
    expect(u.pathname).toBe("/subscription");
    expect(u.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(u.searchParams.get("utm_medium")).toBe("web");
    expect(u.searchParams.get("utm_campaign")).toBe("app_return");
  });

  it("is in the hero, the open menu and the footer on site v2, all read from the one constant (carried from main's #134, row 9808)", () => {
    const hero = read("components/site-v2/SiteHome.tsx");
    const nav = read("components/site-v2/SiteNav.tsx");
    const footer = read("components/site-v2/SiteFooter.tsx");
    expect(hero).toContain("href={platformSubscribeUrl}");
    expect(hero).toContain("Already a listener? Subscribe or manage your account");
    expect(nav.match(/href=\{platformSubscribeUrl\}/g)?.length).toBe(1);
    expect(nav).toContain("Subscribe or manage your account");
    expect(footer).toContain("href={platformSubscribeUrl}");
  });

  it("has every state on the door line and a 44px tap target", () => {
    const css = read("components/site-v2/site-v2.css");
    expect(css).toMatch(/#hello \.door,#menu a\.door:not\(\.sbtn\)\{[^}]*min-height:44px/);
    expect(css).toMatch(/#hello \.door:hover/);
    expect(css).toMatch(/#hello \.door:active/);
    expect(css).toMatch(/#hello \.door:focus-visible/);
  });

  it("types no price and no figure", () => {
    const nav = read("components/site-v2/SiteNav.tsx");
    expect(nav).not.toMatch(/£\s?\d/);
    expect(platformSubscribeUrl).not.toMatch(/\d{2}/);
  });
});
