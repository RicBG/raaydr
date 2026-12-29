import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { carriedDoorHref, firstTouchFromLanding, firstTouchQuery, isAppDoor, withFirstTouch } from "./firstTouch";

const NOW = new Date("2026-12-30T10:00:00.000Z");
const landing = (url: string, referrer?: string) => firstTouchFromLanding({ landingUrl: new URL(url), referrer, now: NOW });

const read = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the first touch, worked out with nothing stored", () => {
  it("reads the campaign from the landing URL and the outside site from the referrer, host only", () => {
    const t = landing(
      "https://raaydr.com/artists?utm_source=Instagram&utm_medium=paid_social&utm_campaign=launch&utm_content=reel1",
      "https://l.instagram.com/?u=https%3A%2F%2Fraaydr.com&e=AT1abc",
    );
    expect(t).toMatchObject({
      utm_source: "instagram",
      utm_medium: "paid_social",
      utm_campaign: "launch",
      utm_content: "reel1",
      referrer: "l.instagram.com",
      landing_path: "/artists",
      first_seen_at: "2026-12-30T10:00:00.000Z",
      platform: "web",
    });
    expect(JSON.stringify(t)).not.toContain("AT1abc");
  });

  it("a referrer alone is a first touch, and www is dropped", () => {
    expect(landing("https://raaydr.com/", "https://www.google.com/search?q=raaydr")).toMatchObject({ referrer: "google.com", landing_path: "/" });
  });

  it("a visit with no utm and no outside referrer carries nothing", () => {
    expect(landing("https://raaydr.com/artists")).toBeNull();
    expect(landing("https://raaydr.com/artists", "https://raaydr.com/")).toBeNull();
    expect(landing("https://raaydr.com/artists", "https://app.raaydr.com/login")).toBeNull();
    expect(landing("https://raaydr.com/artists", "not a url")).toBeNull();
  });

  it("strips anything that is not a plain tag, and caps length", () => {
    const t = landing(`https://raaydr.com/?utm_source=${encodeURIComponent("<script>alert(1)</script>")}&utm_campaign=${"x".repeat(500)}`);
    expect(t?.utm_source).toBe("scriptalert(1)/script");
    expect(t?.utm_source).not.toMatch(/[<>]/);
    expect(t?.utm_campaign).toHaveLength(100);
  });
});

describe("the query a link carries", () => {
  it("is the utm keys, ft_ref and ft_path", () => {
    const q = firstTouchQuery(landing("https://raaydr.com/artists?utm_source=instagram&utm_medium=paid_social&utm_campaign=launch", "https://l.instagram.com/"));
    expect(Object.fromEntries(q)).toEqual({
      utm_source: "instagram",
      utm_medium: "paid_social",
      utm_campaign: "launch",
      ft_ref: "l.instagram.com",
      ft_path: "/artists",
    });
  });

  it("omits empty keys, and adds no bare ft_path when there is nothing else", () => {
    expect(firstTouchQuery(null).toString()).toBe("");
    expect(firstTouchQuery({ landing_path: "/artists" }).toString()).toBe("");
    expect(firstTouchQuery({ utm_source: "x", utm_medium: "" }).toString()).toBe("utm_source=x");
  });

  it("never names raaydr.com as the outside referrer", () => {
    expect(firstTouchQuery({ utm_source: "x", referrer: "app.raaydr.com" }).has("ft_ref")).toBe(false);
  });
});

describe("which links are doors", () => {
  it("is /signup, /join and /login on app.raaydr.com, and nothing else", () => {
    expect(isAppDoor("https://app.raaydr.com/signup")).toBe(true);
    expect(isAppDoor("https://app.raaydr.com/join?utm_source=raaydr_site")).toBe(true);
    expect(isAppDoor("https://app.raaydr.com/login")).toBe(true);
    expect(isAppDoor("https://app.raaydr.com/signup/")).toBe(true);
    expect(isAppDoor("https://app.raaydr.com/subscription")).toBe(false);
    expect(isAppDoor("https://app.raaydr.com/apply/tastemaker")).toBe(false);
    expect(isAppDoor("https://app.raaydr.com/")).toBe(false);
    expect(isAppDoor("https://raaydr.com/signup")).toBe(false);
    expect(isAppDoor("https://app.raaydr.com.evil.example/signup")).toBe(false);
    expect(isAppDoor("http://app.raaydr.com/signup")).toBe(false);
    expect(isAppDoor("/signup")).toBe(false);
  });
});

describe("adding the touch to a link", () => {
  const touch = landing("https://raaydr.com/artists?utm_source=instagram&utm_medium=paid_social&utm_campaign=launch", "https://l.instagram.com/");

  it("adds every key to a bare door link", () => {
    const u = new URL(withFirstTouch("https://app.raaydr.com/login", touch));
    expect(u.pathname).toBe("/login");
    expect(Object.fromEntries(u.searchParams)).toEqual({
      utm_source: "instagram",
      utm_medium: "paid_social",
      utm_campaign: "launch",
      ft_ref: "l.instagram.com",
      ft_path: "/artists",
    });
  });

  it("AD TAG WINS: a visitor with their own utm values replaces the link's whole set, and the rest of the link stays", () => {
    const href = "https://app.raaydr.com/join?utm_source=raaydr_site&utm_medium=web&utm_campaign=listener_join&ref=ABC123#top";
    const u = new URL(withFirstTouch(href, touch));
    expect(u.searchParams.get("utm_source")).toBe("instagram");
    expect(u.searchParams.get("utm_medium")).toBe("paid_social");
    expect(u.searchParams.get("utm_campaign")).toBe("launch");
    expect(href).toContain("raaydr_site");
    expect(u.toString()).not.toContain("raaydr_site");
    expect(u.searchParams.get("ref")).toBe("ABC123");
    expect(u.searchParams.get("ft_ref")).toBe("l.instagram.com");
    expect(u.searchParams.get("ft_path")).toBe("/artists");
    expect(u.hash).toBe("#top");
  });

  it("NEVER A MIX: the link's keys the visitor lacks are dropped, not topped up", () => {
    const u = new URL(
      withFirstTouch("https://app.raaydr.com/signup?utm_source=raaydr_site&utm_medium=web&utm_campaign=artist_signup&utm_content=hero", {
        utm_source: "tiktok",
        referrer: "tiktok.com",
        landing_path: "/",
      }),
    );
    expect(u.searchParams.get("utm_source")).toBe("tiktok");
    expect(u.searchParams.has("utm_medium")).toBe(false);
    expect(u.searchParams.has("utm_campaign")).toBe(false);
    expect(u.searchParams.has("utm_content")).toBe(false);
    expect(u.searchParams.has("utm_term")).toBe(false);
  });

  it("NO TAG KEEPS raaydr_site: a referrer alone leaves the link's own utm set and adds ft_ref", () => {
    const referrerOnly = landing("https://raaydr.com/", "https://www.google.com/search?q=raaydr");
    const href = "https://app.raaydr.com/join?utm_source=raaydr_site&utm_medium=web&utm_campaign=listener_join";
    const u = new URL(withFirstTouch(href, referrerOnly));
    expect(u.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(u.searchParams.get("utm_medium")).toBe("web");
    expect(u.searchParams.get("utm_campaign")).toBe("listener_join");
    expect(u.searchParams.get("ft_ref")).toBe("google.com");
    expect(u.searchParams.get("ft_path")).toBe("/");
  });

  it("leaves a link that carries ft_ref or ft_path alone", () => {
    const href = "https://app.raaydr.com/signup?ft_ref=google.com&ft_path=%2F";
    const u = new URL(withFirstTouch(href, touch));
    expect(u.searchParams.get("ft_ref")).toBe("google.com");
    expect(u.searchParams.get("ft_path")).toBe("/");
  });

  it("returns the link as it was for no touch, and for anything that is not a door", () => {
    expect(withFirstTouch("https://app.raaydr.com/login", null)).toBe("https://app.raaydr.com/login");
    expect(withFirstTouch("https://app.raaydr.com/subscription?utm_source=raaydr_site", touch)).toBe("https://app.raaydr.com/subscription?utm_source=raaydr_site");
    expect(withFirstTouch("https://www.youtube.com/@RAAYDR", touch)).toBe("https://www.youtube.com/@RAAYDR");
  });
});

/** A browser stand-in: the document's own landing URL and referrer, and a cookie setter that records any write so a test can say there was none. */
function stubBrowser(opts: { landing: string; referrer?: string; hostname?: string }) {
  const writes: string[] = [];
  const doc = {
    referrer: opts.referrer ?? "",
    get cookie() {
      return "";
    },
    set cookie(c: string) {
      writes.push(c);
    },
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("performance", { getEntriesByType: () => [{ name: opts.landing }] });
  vi.stubGlobal("window", { location: { href: opts.landing, hostname: opts.hostname ?? "raaydr.com" } });
  return { writes };
}

const CAMPAIGN = "https://raaydr.com/artists?utm_source=instagram&utm_medium=paid_social&utm_campaign=launch";

describe("the links carry the touch with nothing stored", () => {
  it("a door link takes the campaign, and no cookie is ever written", () => {
    const b = stubBrowser({ landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    const out = new URL(carriedDoorHref("https://app.raaydr.com/signup"));
    expect(out.searchParams.get("utm_source")).toBe("instagram");
    expect(out.searchParams.get("ft_ref")).toBe("l.instagram.com");
    expect(out.searchParams.get("ft_path")).toBe("/artists");
    expect(b.writes).toEqual([]);
  });

  it("an ad visitor on a join link that carries raaydr_site is recorded as the ad, in the browser path too", () => {
    stubBrowser({ landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    const out = new URL(carriedDoorHref("https://app.raaydr.com/join?utm_source=raaydr_site&utm_medium=web&utm_campaign=listener_join"));
    expect(Object.fromEntries(out.searchParams)).toEqual({
      utm_source: "instagram",
      utm_medium: "paid_social",
      utm_campaign: "launch",
      ft_ref: "l.instagram.com",
      ft_path: "/artists",
    });
  });

  it("a client side hop to another page keeps the landing's campaign, because the navigation entry does not change", () => {
    stubBrowser({ landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    (window.location as { href: string }).href = "https://raaydr.com/how-it-works";
    expect(new URL(carriedDoorHref("https://app.raaydr.com/join")).searchParams.get("utm_campaign")).toBe("launch");
  });

  it("a visitor who walked in with nothing gets the link as it was", () => {
    stubBrowser({ landing: "https://raaydr.com/" });
    expect(carriedDoorHref("https://app.raaydr.com/join?utm_source=raaydr_site")).toBe("https://app.raaydr.com/join?utm_source=raaydr_site");
  });

  it("on the server it is the link unchanged", () => {
    expect(carriedDoorHref("https://app.raaydr.com/login")).toBe("https://app.raaydr.com/login");
  });
});

describe("the wiring", () => {
  it("the root layout mounts the carrier once", () => {
    const layout = read("app/layout.tsx");
    expect(layout.match(/<FirstTouchLinks \/>/g)).toHaveLength(1);
  });

  it("the carrier listens for click, middle click and the copy-address menu, in the capture phase", () => {
    const src = read("components/FirstTouchLinks.tsx");
    expect(src).toContain('"click", "auxclick", "contextmenu"');
    expect(src).toContain("addEventListener(name, carry, true)");
  });

  it("the shared form's door redirect goes through it", () => {
    expect(read("components/WaitlistForm.tsx")).toContain("carriedDoorHref(visitorApplyUrl(applyAt))");
  });

  it("NO COOKIE: nothing under components, app or lib sets one for the first touch, and the old name is gone", () => {
    const writers = ["components", "app", "lib"].flatMap((d) => grepFiles(d, /document\.cookie\s*=(?!=)/));
    expect(writers.filter((f) => !/\.test\.tsx?$/.test(f) && /firstTouch|FirstTouch/i.test(f))).toEqual([]);
    for (const f of ["lib/firstTouch.ts", "components/FirstTouchLinks.tsx", "app/layout.tsx"]) {
      expect(read(f)).not.toMatch(/FIRST_TOUCH_COOKIE|syncFirstTouchCookie|rememberFirstTouchIfAgreed|forgetFirstTouch|effectiveConsent/);
    }
  });
});

import { readdirSync, statSync } from "node:fs";
function grepFiles(dir: string, re: RegExp): string[] {
  const root = path.resolve(__dirname, "..", dir);
  const out: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = path.join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name) && re.test(readFileSync(p, "utf8"))) out.push(p);
    }
  };
  walk(root);
  return out;
}
