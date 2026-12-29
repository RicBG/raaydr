import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BLANK_TEXT_CHARS, NAV_BLANK_CHECK_MS, NAV_STALL_MS, isBlankPage, watchedNavigation } from "./navSafetyNet";

const base = { currentHref: "https://raaydr.com/for-listeners", button: 0, modified: false };

describe("the page change safety net (row 9651 item B)", () => {
  it("watches a plain link to another page of the site", () => {
    expect(watchedNavigation({ ...base, href: "/artists" })).toBe("https://raaydr.com/artists");
    expect(watchedNavigation({ ...base, href: "https://raaydr.com/artists?x=1#a" })).toBe("https://raaydr.com/artists?x=1#a");
  });

  it("leaves alone same page links, other sites, new tabs, downloads, modified and non primary clicks", () => {
    expect(watchedNavigation({ ...base, href: "/for-listeners#join" })).toBeNull();
    expect(watchedNavigation({ ...base, href: "#join" })).toBeNull();
    expect(watchedNavigation({ ...base, href: "https://app.raaydr.com/login" })).toBeNull();
    expect(watchedNavigation({ ...base, href: "/artists", target: "_blank" })).toBeNull();
    expect(watchedNavigation({ ...base, href: "/artists", download: true })).toBeNull();
    expect(watchedNavigation({ ...base, href: "/artists", modified: true })).toBeNull();
    expect(watchedNavigation({ ...base, href: "/artists", button: 1 })).toBeNull();
    expect(watchedNavigation({ ...base, href: "mailto:help@raaydr.com" })).toBeNull();
  });

  it("calls a page with almost no text blank, and a missing main not blank", () => {
    expect(isBlankPage("")).toBe(true);
    expect(isBlankPage("   \n ")).toBe(true);
    expect(isBlankPage("x".repeat(BLANK_TEXT_CHARS - 1))).toBe(true);
    expect(isBlankPage("x".repeat(BLANK_TEXT_CHARS))).toBe(false);
    expect(isBlankPage(null)).toBe(false);
  });

  it("gives a slow page time to arrive before it steps in", () => {
    expect(NAV_STALL_MS).toBeGreaterThanOrEqual(5000);
    expect(NAV_BLANK_CHECK_MS).toBeGreaterThanOrEqual(2000);
  });

  it("is mounted once in the layout", () => {
    const src = readFileSync(join(__dirname, "..", "app/layout.tsx"), "utf8");
    expect(src).toContain("<NavSafetyNet />");
  });
});
