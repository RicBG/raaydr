import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FIRST_TOUCH_COOKIE,
  FIRST_TOUCH_MAX_AGE_SECONDS,
  carriedDoorHref,
  firstTouchFromLanding,
  firstTouchQuery,
  forgetFirstTouch,
  isAppDoor,
  rememberFirstTouchIfAgreed,
  syncFirstTouchCookie,
  withFirstTouch,
} from "./firstTouch";
import { CONSENT_STORAGE_KEY } from "./consent";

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

  it("NEVER overwrites a key the link already has, and keeps the rest of it", () => {
    const href = "https://app.raaydr.com/join?utm_source=raaydr_site&utm_medium=web&utm_campaign=listener_join&ref=ABC123#top";
    const u = new URL(withFirstTouch(href, touch));
    expect(u.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(u.searchParams.get("utm_medium")).toBe("web");
    expect(u.searchParams.get("utm_campaign")).toBe("listener_join");
    expect(u.searchParams.get("ref")).toBe("ABC123");
    expect(u.searchParams.get("ft_ref")).toBe("l.instagram.com");
    expect(u.searchParams.get("ft_path")).toBe("/artists");
    expect(u.hash).toBe("#top");
  });

  it("fills only the utm keys the link does not have", () => {
    const u = new URL(withFirstTouch("https://app.raaydr.com/signup?utm_source=raaydr_site", { utm_source: "tiktok", utm_content: "clip", referrer: "tiktok.com", landing_path: "/" }));
    expect(u.searchParams.get("utm_source")).toBe("raaydr_site");
    expect(u.searchParams.get("utm_content")).toBe("clip");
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

/** A browser stand-in: a cookie jar, a consent store, and the document's own landing URL and referrer. */
function stubBrowser(opts: { consent?: "granted" | "denied"; gpc?: boolean; landing: string; referrer?: string; hostname?: string; cookie?: string }) {
  const jar = new Map<string, string>();
  if (opts.cookie) for (const part of opts.cookie.split(";")) jar.set(part.split("=")[0].trim(), part.slice(part.indexOf("=") + 1));
  const writes: string[] = [];
  const store = new Map<string, string>();
  if (opts.consent) store.set(CONSENT_STORAGE_KEY, opts.consent);
  const doc = {
    referrer: opts.referrer ?? "",
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(c: string) {
      writes.push(c);
      const [pair] = c.split(";");
      const name = pair.split("=")[0].trim();
      if (/Max-Age=0/.test(c)) jar.delete(name);
      else jar.set(name, pair.slice(pair.indexOf("=") + 1));
    },
  };
  vi.stubGlobal("document", doc);
  vi.stubGlobal("navigator", { globalPrivacyControl: opts.gpc === true });
  vi.stubGlobal("performance", { getEntriesByType: () => [{ name: opts.landing }] });
  vi.stubGlobal("window", {
    location: { href: opts.landing, hostname: opts.hostname ?? "raaydr.com" },
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
  });
  return { jar, writes };
}

const CAMPAIGN = "https://raaydr.com/artists?utm_source=instagram&utm_medium=paid_social&utm_campaign=launch";

describe("the cookie is set only for a visitor who agreed", () => {
  it("AGREED: sets raaydr_ft with the 9852 attributes, and the value decodes to the touch", () => {
    const b = stubBrowser({ consent: "granted", landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    syncFirstTouchCookie();
    expect(b.writes).toHaveLength(1);
    const c = b.writes[0];
    expect(c.startsWith(`${FIRST_TOUCH_COOKIE}=`)).toBe(true);
    expect(c).toContain("Domain=.raaydr.com");
    expect(c).toContain("Path=/");
    expect(c).toContain(`Max-Age=${FIRST_TOUCH_MAX_AGE_SECONDS}`);
    expect(FIRST_TOUCH_MAX_AGE_SECONDS).toBe(7776000);
    expect(c).toContain("SameSite=Lax");
    expect(c).toContain("Secure");
    const value = JSON.parse(decodeURIComponent(c.split(";")[0].split("=")[1]));
    expect(value).toMatchObject({ utm_source: "instagram", utm_medium: "paid_social", utm_campaign: "launch", referrer: "l.instagram.com", landing_path: "/artists", platform: "web" });
    expect(typeof value.first_seen_at).toBe("string");
  });

  it("REFUSED: no cookie is written at all", () => {
    const b = stubBrowser({ consent: "denied", landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    syncFirstTouchCookie();
    expect(b.writes).toEqual([]);
  });

  it("UNANSWERED: no cookie is written at all", () => {
    const b = stubBrowser({ landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    syncFirstTouchCookie();
    expect(b.writes).toEqual([]);
  });

  it("Global Privacy Control with no stored answer is a no", () => {
    const b = stubBrowser({ gpc: true, landing: CAMPAIGN });
    syncFirstTouchCookie();
    expect(b.writes).toEqual([]);
  });

  it("an explicit yes beats GPC, exactly as the banner does", () => {
    const b = stubBrowser({ consent: "granted", gpc: true, landing: CAMPAIGN });
    syncFirstTouchCookie();
    expect(b.writes).toHaveLength(1);
  });

  it("never overwrites a cookie that is already there", () => {
    const b = stubBrowser({ consent: "granted", landing: "https://raaydr.com/pulse?utm_source=other", cookie: `${FIRST_TOUCH_COOKIE}=%7B%22utm_source%22%3A%22instagram%22%7D` });
    syncFirstTouchCookie();
    expect(b.writes).toEqual([]);
    expect(b.jar.get(FIRST_TOUCH_COOKIE)).toBe("%7B%22utm_source%22%3A%22instagram%22%7D");
  });

  it("agreed with nothing worth keeping writes nothing", () => {
    const b = stubBrowser({ consent: "granted", landing: "https://raaydr.com/artists" });
    syncFirstTouchCookie();
    expect(b.writes).toEqual([]);
  });

  it("WITHDRAWING consent removes it", () => {
    const b = stubBrowser({ consent: "denied", landing: CAMPAIGN, cookie: `${FIRST_TOUCH_COOKIE}=abc` });
    syncFirstTouchCookie();
    expect(b.writes).toHaveLength(1);
    expect(b.writes[0]).toContain("Max-Age=0");
    expect(b.writes[0]).toContain("Domain=.raaydr.com");
    expect(b.jar.has(FIRST_TOUCH_COOKIE)).toBe(false);
  });

  it("off raaydr.com (a preview, localhost) it sends no Domain, which a browser would refuse", () => {
    const writes: string[] = [];
    const r = rememberFirstTouchIfAgreed(landing(CAMPAIGN), { consent: "granted", cookie: "", hostname: "raaydr-git-x-beyond-greatness.vercel.app", write: (c) => writes.push(c) });
    expect(r).toBe("set");
    expect(writes[0]).not.toContain("Domain=");
    const gone: string[] = [];
    forgetFirstTouch({ hostname: "localhost", write: (c) => gone.push(c) });
    expect(gone[0]).not.toContain("Domain=");
  });

  it("says why it did nothing", () => {
    const env = { cookie: "", hostname: "raaydr.com", write: () => {} };
    expect(rememberFirstTouchIfAgreed(landing(CAMPAIGN), { ...env, consent: "denied" })).toBe("no consent");
    expect(rememberFirstTouchIfAgreed(null, { ...env, consent: "granted" })).toBe("nothing to keep");
    expect(rememberFirstTouchIfAgreed(landing(CAMPAIGN), { ...env, consent: "granted", cookie: `${FIRST_TOUCH_COOKIE}=x` })).toBe("already set");
  });
});

describe("the links carry the touch whatever the consent answer", () => {
  it.each([["agreed", "granted"], ["refused", "denied"], ["unanswered", undefined]] as const)("%s: a door link takes the campaign with nothing stored", (_label, consent) => {
    const b = stubBrowser({ consent, landing: CAMPAIGN, referrer: "https://l.instagram.com/" });
    const out = new URL(carriedDoorHref("https://app.raaydr.com/signup"));
    expect(out.searchParams.get("utm_source")).toBe("instagram");
    expect(out.searchParams.get("ft_ref")).toBe("l.instagram.com");
    expect(out.searchParams.get("ft_path")).toBe("/artists");
    if (consent !== "granted") expect(b.writes).toEqual([]);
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
    expect(src).toContain("CONSENT_CHANGE_EVENT");
  });

  it("the shared form's door redirect goes through it", () => {
    expect(read("components/WaitlistForm.tsx")).toContain("carriedDoorHref(visitorApplyUrl(applyAt))");
  });

  it("only lib/firstTouch.ts writes the cookie, and it is gated on consent", () => {
    const src = read("lib/firstTouch.ts");
    expect(src).toContain('env.consent !== "granted"');
    expect(src).toContain('effectiveConsent() === "granted"');
    const writers = ["components", "app", "lib"].flatMap((d) => grepFiles(d, /document\.cookie\s*=(?!=)/));
    expect(writers.filter((f) => !f.endsWith("lib/firstTouch.ts") && !f.endsWith(".test.ts") && !f.endsWith(".test.tsx"))).toEqual([]);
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
