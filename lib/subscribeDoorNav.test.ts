import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { platformSubscribeUrl } from "./siteConfig";

/*
 * THE SUBSCRIBE DOOR IN THE NAV (rows 9583 and 9586, Ric 28 December). The app's "Want the rest?" link opens this site and the only account link
 * was Log in, which lands a listener on Discover. The bar now carries Subscribe at every width, and the open menu carries a line for it.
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

  it("is in the bar, in the open menu and under the hero's button, all read from the one constant", () => {
    const nav = read("components/Nav.tsx");
    expect(read("components/sections/Hero.tsx")).toContain("href={platformSubscribeUrl}");
    expect(read("components/sections/Hero.module.css")).toMatch(/@media \(min-width: 1201px\) \{\s*\.doorLine \{\s*display: block/);
    expect(nav.match(/href=\{platformSubscribeUrl\}/g)?.length).toBe(2);
    expect(nav).toContain(">\n            Subscribe\n          </a>");
    expect(nav).toContain("Subscribe or manage your account");
  });

  it("is a 44px pill in the bar on a phone or tablet, and is not in a desktop bar, which has no room for it", () => {
    const css = read("components/Nav.module.css");
    const phone = css.slice(css.indexOf("@media (max-width: 1200px)"));
    expect(phone).toMatch(/\.subscribeLink \{[^}]*display: inline-flex[^}]*min-height: 44px/);
    expect(phone).not.toMatch(/\.subscribeLink,[^{]*\{\s*display: none/);
    expect(css.slice(0, css.indexOf("@media (max-width: 1200px)"))).toMatch(/\.subscribeLink \{\s*display: none;/);
  });

  it("types no price and no figure", () => {
    const nav = read("components/Nav.tsx");
    expect(nav).not.toMatch(/£\s?\d/);
    expect(platformSubscribeUrl).not.toMatch(/\d{2}/);
  });
});
