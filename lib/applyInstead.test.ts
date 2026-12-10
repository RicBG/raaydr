import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applicationUrlFor } from "./applyInstead";
import { applyUrl, joinUrl, siteConfig } from "./siteConfig";
import { WAITLIST_ROLE_SLUGS } from "./waitlistRoles";

describe("which roles apply instead of joining a list", () => {
  it("sends a tastemaker to the platform application with the ruled UTMs, from any form", () => {
    expect(applicationUrlFor("tastemaker")).toBe(applyUrl.tastemaker);
    expect(applyUrl.tastemaker).toContain("https://app.raaydr.com/apply/tastemaker?");
    expect(applyUrl.tastemaker).toContain("utm_source=raaydr_site");
    expect(applyUrl.tastemaker).toContain("utm_campaign=tastemakers");
  });

  it("leaves every other role where it is: listeners and producers join the list, artists already apply in the form", () => {
    const others = WAITLIST_ROLE_SLUGS.filter((s) => s !== "tastemaker");
    expect(others.length).toBe(3);
    for (const slug of others) expect(applicationUrlFor(slug)).toBeNull();
  });
});

describe("the shared form", () => {
  const form = readFileSync(join(__dirname, "../components/WaitlistForm.tsx"), "utf8");

  it("hands a tastemaker to the application BEFORE anything is posted, so no waitlist row can be written", () => {
    const handoff = form.indexOf("applicationUrlFor(slug)");
    expect(handoff).toBeGreaterThan(-1);
    expect(handoff).toBeLessThan(form.indexOf("fetch("));
    expect(handoff).toBeLessThan(form.indexOf("submitArtistApplication(", form.indexOf("async function onSubmit")));
  });

  it("offers the application link as soon as Tastemaker is picked, not only on submit", () => {
    expect(form).toContain("applicationUrlFor(ROLE_LABEL_TO_SLUG[role])");
    expect(form).toContain("Apply to join");
  });
});

describe("the waitlist route refuses a tastemaker at the door", () => {
  it("returns 400 for role tastemaker before anything is written", () => {
    const route = readFileSync(join(import.meta.dirname, "../app/api/waitlist/route.ts"), "utf8");
    const refusal = route.indexOf("applicationUrlFor(role)");
    expect(refusal).toBeGreaterThan(route.indexOf("isWaitlistRoleSlug(role)"));
    expect(refusal).toBeLessThan(route.indexOf("p_role: role"));
    expect(route).toContain("status: 400");
  });
});

describe("listeners sign up once the site is live (board rows 7679 and 7689)", () => {
  it("keeps a listener on the waitlist in waitlist mode, and sends them to the platform's join page in live mode", () => {
    expect(applicationUrlFor("listener", false)).toBeNull();
    expect(applicationUrlFor("listener", true)).toBe(joinUrl.listener);
  });

  it("points at the password free join page with the ruled UTMs, and the site is still in waitlist mode", () => {
    expect(joinUrl.listener).toContain("https://app.raaydr.com/join?");
    expect(joinUrl.listener).toContain("utm_source=raaydr_site");
    expect(joinUrl.listener).toContain("utm_campaign=listener_signup");
    expect(siteConfig.mode).toBe("waitlist");
  });

  it("leaves artists and producers alone in live mode, and tastemakers on their application", () => {
    expect(applicationUrlFor("artist", true)).toBeNull();
    expect(applicationUrlFor("songwriter_producer", true)).toBeNull();
    expect(applicationUrlFor("tastemaker", true)).toBe(applyUrl.tastemaker);
  });

  it("says Sign up, and not the old live words, on every listener button", () => {
    expect(siteConfig.cta.live).toEqual({ primary: "Sign up", closing: "Sign up" });
    const form = readFileSync(join(__dirname, "../components/WaitlistForm.tsx"), "utf8");
    expect(form).toContain("signingUp ? ctaCopy().primary");
    const nav = readFileSync(join(__dirname, "../components/Nav.tsx"), "utf8");
    const hero = readFileSync(join(__dirname, "../components/sections/Hero.tsx"), "utf8");
    expect(nav).toContain("joinUrl.listener");
    expect(hero).toContain("joinUrl.listener");
  });
});
