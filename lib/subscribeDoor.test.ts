import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { platformSubscribeUrl } from "./siteConfig";

const ROOT = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("the Subscribe door (board row 9583)", () => {
  it("goes to the platform's /subscription with the site's UTMs inside the constant", () => {
    const url = new URL(platformSubscribeUrl);
    expect(url.origin).toBe("https://app.raaydr.com");
    expect(url.pathname).toBe("/subscription");
    expect(url.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(url.searchParams.get("utm_medium")).toBe("web");
    expect(url.searchParams.get("utm_campaign")).toBe("subscribe_door");
  });

  it("is on the home page hero and in the mobile menu, both reading the one constant", () => {
    expect(read("components/sections/Hero.tsx")).toContain("href={platformSubscribeUrl}");
    expect(read("components/Nav.tsx")).toContain("href={platformSubscribeUrl}");
    expect(read("components/sections/Hero.tsx")).not.toContain("app.raaydr.com");
    expect(read("components/Nav.tsx")).not.toContain("app.raaydr.com");
  });

  it("is a phone and tablet door in the hero, hidden on a desktop where the nav has Log in", () => {
    const css = read("components/sections/Hero.module.css");
    expect(css).toMatch(/\.appDoor\s*\{\s*display:\s*none/);
    expect(css).toMatch(/@media \(max-width: 920px\)\s*\{\s*\.appDoor\s*\{\s*display:\s*inline-flex/);
  });
});
