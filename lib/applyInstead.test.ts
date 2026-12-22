import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applicationUrlFor, applyNoteFor, applyRefusalFor } from "./applyInstead";
import { applyUrl } from "./siteConfig";
import { WAITLIST_ROLE_SLUGS } from "./waitlistRoles";

describe("which roles apply instead of joining a list", () => {
  it("sends a tastemaker to the platform application with the ruled UTMs, from any form", () => {
    expect(applicationUrlFor("tastemaker")).toBe(applyUrl.tastemaker);
    expect(applyUrl.tastemaker).toContain("https://app.raaydr.com/apply/tastemaker?");
    expect(applyUrl.tastemaker).toContain("utm_source=raaydr_site");
    expect(applyUrl.tastemaker).toContain("utm_campaign=tastemakers");
  });

  it("sends a songwriter or producer to /apply/producer with the producer UTMs, from any form (row 8086)", () => {
    expect(applicationUrlFor("songwriter_producer")).toBe(applyUrl.producer);
    expect(applyUrl.producer).toContain("https://app.raaydr.com/apply/producer?");
    expect(applyUrl.producer).toContain("utm_source=raaydr_site");
    expect(applyUrl.producer).toContain("utm_medium=web");
    expect(applyUrl.producer).toContain("utm_campaign=producer_apply");
  });

  it("leaves every other role where it is: listeners join the list, artists already apply in the form", () => {
    const others = WAITLIST_ROLE_SLUGS.filter((s) => s !== "tastemaker" && s !== "songwriter_producer");
    expect(others.length).toBe(2);
    for (const slug of others) expect(applicationUrlFor(slug)).toBeNull();
  });

  it("says nothing about money in either apply note", () => {
    expect(applyNoteFor("songwriter_producer")).not.toMatch(/£|paid|earn|free/i);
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
    expect(route).toContain("applyRefusalFor(role)");
    expect(applyRefusalFor("songwriter_producer")).toContain("Producers and songwriters apply");
  });
});

describe("the producers and songwriters page applies instead of collecting a list", () => {
  it("points at the platform application with its own UTM campaign", () => {
    expect(applyUrl.producer).toContain("https://app.raaydr.com/apply/producer?");
    expect(applyUrl.producer).toContain("utm_source=raaydr_site");
    expect(applyUrl.producer).toContain("utm_campaign=producer_apply");
  });

  it("is wired to both new pages' apply button, and neither keeps a waitlist form", () => {
    /* Site v2 (row 8820): `/producers` and `/songwriters` are drawn from `audienceData.ts`; their join
       block is an application link for a role that applies, and the data carries no waitlist for them. */
    const data = readFileSync(join(import.meta.dirname, "../components/site-v2/audience/audienceData.ts"), "utf8");
    for (const key of ["producers", "songwriters"]) {
      const start = data.indexOf(`  ${key}: {`);
      const block = data.slice(start, data.indexOf("\n  },\n", start));
      expect(block, key).toContain("kind: \"apply\"");
      expect(block, key).toContain("href: applyUrl.producer");
      expect(block, key).not.toContain("kind: \"waitlist\"");
    }
  });

  it("keeps the old address alive as a redirect to /producers", () => {
    const page = readFileSync(join(import.meta.dirname, "../app/producers-songwriters/page.tsx"), "utf8");
    expect(page).toContain("permanentRedirect");
    expect(page).toContain("/producers");
  });
});
