import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applyNoteFor, doorLabelFor, signUpUrlFor } from "@/lib/applyInstead";
import { WAITLIST_ROLE_SLUGS } from "@/lib/waitlistRoles";

const root = join(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const home = read("components/site-v2/SiteHome.tsx");
const css = read("components/site-v2/site-v2.css");
const lower = read("components/site-v2/home-lower.css");

/* Ric's final desktop pass on PR 126, board row 9817. Items 1 and 8 have their own tests (openingLands.test.ts, the transition files). */
describe("row 9817", () => {
  it("item 2: on a desktop the Who it's for section runs further, so the last panel holds as long as the others; the phone is unchanged", () => {
    expect(home).toContain("(f.ph ? 3.55 : WHO_UNITS_DESKTOP)");
    expect(home).toContain("const WHO_UNITS_DESKTOP = 3.9;");
    expect(css).toContain("#who{height:calc(var(--H)*4.6);z-index:5}@media(min-width:761px){#who{height:calc(var(--H)*4.96)}}");
  });

  it("item 3: the calculator's estimate line takes the site's button to text step on a desktop", () => {
    expect(lower).toContain("@media(min-width:761px){main #money .bts+.note{margin-top:var(--rh-cta)}}");
    expect(read("components/site-v2/audience/audience.css")).toContain("@media(min-width:761px){.sv2a.sv2u #money .bts+.note{margin-top:var(--rh-cta)}}");
  });

  it("item 4: the receipt no longer ends on the handwritten sign off, and the rest of it is still there", () => {
    const receipt = read("components/site-v2/Receipt.tsx");
    expect(receipt).not.toContain("Reenie Beanie");
    expect(receipt).toContain("Attention paid");
    expect(receipt).toContain("Your attention receipt");
  });

  it("item 5: the home line reads as Ric wrote it", () => {
    expect(home).toContain('text: "Streaming is broken."');
    expect(home).toContain('text: "So we fixed it."');
    expect(home).toContain('text: "Now everyone wins."');
    expect(home).not.toContain("We fixed streaming.");
  });

  it("item 6: People are the algorithm is on the home page after How it works, with the live site's own words", () => {
    expect(home.indexOf("<HowItWorks />")).toBeLessThan(home.indexOf("<WhoItsFor />"));
    /* moved after Who it's for by Ric on 30 December 2026: row10016.test.ts pins the new order */
    expect(home.indexOf("<WhoItsFor />")).toBeLessThan(home.indexOf("<PeopleAlgorithm />"));
    const section = read("components/site-v2/PeopleAlgorithm.tsx");
    expect(section).toContain("People are the algorithm.");
    expect(section).toContain("No black box deciding who gets heard.");
    expect(section).toContain("They are the engine.");
    expect(section).not.toMatch(/[\u2012-\u2015]/);
  });

  it("item 7: an artist signs straight in, and the form says sign up, not apply", () => {
    const url = new URL(signUpUrlFor("artist") ?? "");
    expect(url.origin + url.pathname).toBe("https://app.raaydr.com/signup");
    expect(url.searchParams.get("utm_campaign")).toBe("artist_signup");
    expect(doorLabelFor("artist")).toBe("Sign up now");
    expect(applyNoteFor("artist")).toMatch(/sign up/i);
    /* the roles that still apply are untouched, and a role with no door has none */
    expect(doorLabelFor("tastemaker")).toBe("Apply to join");
    expect(doorLabelFor("songwriter_producer")).toBe("Apply to join");
    for (const slug of WAITLIST_ROLE_SLUGS.filter((s) => s !== "artist" && s !== "listener")) expect(signUpUrlFor(slug)).toBeNull();
    const form = read("components/WaitlistForm.tsx");
    expect(form).toContain("const applying = isArtist && applicationsConfigured() && !applyBase;");
    expect(read("lib/faqData.ts")).toContain("Artists sign up straight in. Producers, songwriters and tastemakers apply to join.");
  });
});

/* Item 8, row 9812: the phone's page change is a CSS entrance, and never a view transition */
describe("row 9817 item 8", () => {
  const arrival = read("components/PageArrival.tsx");
  const globals = read("app/globals.css");
  it("is opacity and transform only, a 20px rise over 320ms (row 9911), with nothing else animated", () => {
    const block = globals.slice(globals.indexOf("@keyframes page-arrive"), globals.indexOf("/* ---------- Motion hygiene"));
    expect(block).toContain("opacity: 0;");
    expect(block).toContain("transform: translateY(20px);");
    expect(block).toContain("320ms");
    expect(block).not.toMatch(/filter|blur|visibility|display:/);
    expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.page-arrive \{\s*animation: none;/);
  });
  it("calls no view transition, runs only on a touch phone and only after the first render, and only touches main", () => {
    const code = arrival.slice(arrival.indexOf("export default"));
    expect(code).not.toMatch(/startViewTransition|ViewTransition/);
    expect(code).toContain("if (first.current)");
    expect(code).toContain("if (!isTouchPhone()) return;");
    expect(code).toContain('document.querySelector("main")');
    expect(code).toContain("useLayoutEffect");
    expect(read("app/layout.tsx")).toContain("<PageArrival />");
  });
  it("leaves the route transition's phone rule alone", () => {
    expect(read("components/RouteTransition.tsx")).toContain('default={phone ? "none" : "auto"}');
  });
});
