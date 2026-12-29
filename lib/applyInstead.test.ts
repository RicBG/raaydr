import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applicationUrlFor, applyNoteFor, applyRefusalFor, doorLabelFor, freeAccountUrlFor } from "./applyInstead";
import { applyUrl } from "./siteConfig";
import { withVisitorUtms } from "./visitorApplyUrl";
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

  it("leaves every other role where it is: listeners go to the free account instead (row 9808), artists already apply in the form", () => {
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

describe("the apply links carry the visitor's own UTMs (row 9190)", () => {
  const ad = "?utm_source=Meta&utm_medium=paid_social&utm_campaign=test&utm_content=reel1";

  it("replaces the site's tags with the ones the visitor arrived with, all of them", () => {
    const href = new URL(withVisitorUtms(applyUrl.tastemaker, ad, {}));
    expect(href.origin + href.pathname).toBe("https://app.raaydr.com/apply/tastemaker");
    expect(href.searchParams.get("utm_source")).toBe("meta");
    expect(href.searchParams.get("utm_medium")).toBe("paid_social");
    expect(href.searchParams.get("utm_campaign")).toBe("test");
    expect(href.searchParams.get("utm_content")).toBe("reel1");
    /* the site's own campaign is dropped, not mixed in with a different source */
    expect(withVisitorUtms(applyUrl.tastemaker, ad, {})).not.toContain("raaydr_site");
    expect(withVisitorUtms(applyUrl.tastemaker, ad, {})).not.toContain("campaign=tastemakers");
  });

  it("uses the attribution stored on the landing page when this page has none in its address", () => {
    const href = new URL(withVisitorUtms(applyUrl.producer, "", { utm_source: "instagram", utm_campaign: "dec" }));
    expect(href.searchParams.get("utm_source")).toBe("instagram");
    expect(href.searchParams.get("utm_campaign")).toBe("dec");
    expect(href.searchParams.has("utm_medium")).toBe(false);
  });

  it("prefers this page's address over what was stored", () => {
    const href = new URL(withVisitorUtms(applyUrl.producer, "?utm_source=tiktok", { utm_source: "instagram" }));
    expect(href.searchParams.get("utm_source")).toBe("tiktok");
  });

  it("falls back to the site's own tags only when the visitor arrived with none", () => {
    expect(withVisitorUtms(applyUrl.tastemaker, "", {})).toBe(applyUrl.tastemaker);
    expect(withVisitorUtms(applyUrl.producer, "?foo=bar", { referrer: "https://x.test/", landing_path: "/" })).toBe(
      applyUrl.producer,
    );
  });

  it("strips anything that is not a plain tag before it goes on the link", () => {
    const href = withVisitorUtms(applyUrl.producer, "?utm_source=meta%26next%3Dhttps%3A%2F%2Fevil.test", {});
    expect(new URL(href).searchParams.get("next")).toBeNull();
    expect(new URL(href).searchParams.get("utm_source")).toBe("metanexthttpsevil.test");
  });

  it("is what every apply button on the site goes through", () => {
    const root = join(import.meta.dirname, "..");
    const read = (f: string) => readFileSync(join(root, f), "utf8");
    expect(read("components/site-v2/audience/AudienceV2.tsx")).not.toMatch(/href=\{joinAction\.href\}/);
    expect(read("components/site-v2/audience/AudienceV2.tsx")).toContain("<ApplyLink");
    expect(read("components/WaitlistForm.tsx")).toContain("visitorApplyUrl(applyAt)");
    expect(read("components/WaitlistForm.tsx")).toContain("useVisitorApplyHref(applyBase)");
  });
});

describe("the call to action says what the visitor is doing (row 9190)", () => {
  const data = readFileSync(join(import.meta.dirname, "../components/site-v2/audience/audienceData.ts"), "utf8");
  const block = (key: string) => {
    const start = data.indexOf(`  ${key}: {`);
    return data.slice(start, data.indexOf("\n  },\n", start));
  };

  it("is Apply now for producers, songwriters and tastemakers, and Sign up now for artists (row 9576, Ric's ruling on row 9575)", () => {
    expect(block("artists")).toContain('button: "Sign up now"');
    expect(block("artists")).not.toContain('button: "Apply now"');
    for (const key of ["producers", "songwriters", "tastemakers"]) {
      expect(block(key), key).toContain('button: "Apply now"');
      expect(block(key), key).not.toContain('button: "Sign up now"');
    }
  });

  it("stays Sign up now for listeners", () => {
    expect(block("listeners")).toContain('button: "Sign up now"');
  });

  it("opens the home page form on no role, so the visitor picks", () => {
    const home = readFileSync(join(import.meta.dirname, "../components/site-v2/HomeJoin.tsx"), "utf8");
    expect(home).not.toMatch(/defaultRole=/);
  });

  it("puts a second form high on the artist page with its own source and keeps the bottom one; the listener page sends both buttons to the free account", () => {
    const page = readFileSync(join(import.meta.dirname, "../components/site-v2/audience/AudienceV2.tsx"), "utf8");
    expect(page).toContain('id="join-top"');
    expect(page).toContain("source={`${joinAction.source}-top`}");
    expect(page).toContain("source={joinAction.source}");
    /* Row 9808: the listener page no longer has a list form; its two buttons go to the free account. */
    expect(data).not.toContain('source: "site-v2-listeners"');
    expect(data).toMatch(/joinAction: \{ kind: "apply", href: platformJoinUrl/);
    expect(data).toContain('source: "site-v2-artists"');
  });
});

describe("listeners create a free account, they do not wait on a list (row 9808)", () => {
  it("sends the Listener role to the platform's /join with the site's UTMs", () => {
    const url = new URL(freeAccountUrlFor("listener") ?? "");
    expect(url.origin + url.pathname).toBe("https://app.raaydr.com/join");
    expect(url.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(url.searchParams.get("utm_medium")).toBe("web");
    expect(url.searchParams.get("utm_campaign")).toBe("listener_join");
  });
  it("sends no other role there", () => {
    for (const slug of WAITLIST_ROLE_SLUGS.filter((s) => s !== "listener")) expect(freeAccountUrlFor(slug)).toBeNull();
  });
  it("words the button and the line plainly, with no money and no list", () => {
    expect(doorLabelFor("listener")).toBe("Create your free account");
    expect(applyNoteFor("listener")).not.toMatch(/£|\d|waitlist|list\b/i);
    expect(applyNoteFor("listener")).not.toMatch(/[\u2012-\u2015]|--/);
  });
  it("no listener facing line in the code says listeners wait on a list", () => {
    const root = join(import.meta.dirname, "..");
    const faq = readFileSync(join(root, "lib/faqData.ts"), "utf8");
    expect(faq).not.toMatch(/Listening opens in waves/);
    expect(faq).not.toMatch(/Claim your spot and we'll tell you/);
    expect(readFileSync(join(root, "lib/siteConfig.ts"), "utf8")).not.toMatch(/platform signup is invite only/);
    expect(readFileSync(join(root, "components/JoinedModal.tsx"), "utf8")).not.toMatch(/before launch with your access code/);
    expect(readFileSync(join(root, "content/pulse/what-is-raaydr.md"), "utf8")).not.toMatch(/RAAYDR is in pre-launch/);
  });
});
