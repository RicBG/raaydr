import { effectiveConsent } from "@/lib/consent";

/*
 * WHERE A VISITOR CAME FROM, carried into the app's sign up doors (board rows 9880 and 9905, Riz, 29 December 2026).
 *
 * From 1 January everybody makes an account directly at app.raaydr.com, and the waitlist, which was the only place a utm source was ever
 * kept, is retired. The platform records `first_touch` at sign up (raaydr-platform #1373, `apps/web/src/lib/first-touch.ts`); this is the
 * raaydr.com half that hands it the source. The shape is `firstTouchQuery` in that file, restated here rather than imported because the two
 * repositories do not share code.
 *
 * THE TWO PATHS, and the line between them is the consent choice:
 *
 *   1. ALWAYS, with nothing stored. The touch is worked out from the URL this document was loaded at (the navigation entry, which survives
 *      client side navigation) and `document.referrer`, and written into the link itself: the five `utm_*` keys, `ft_ref` (the outside
 *      site's host) and `ft_path` (the landing path). Nothing is written to the device, so this is outside PECR and Rulebook G4-16.
 *   2. ONLY WHEN `effectiveConsent()` IS "granted", the cookie `raaydr_ft` as well, on `.raaydr.com`, never replaced. The app reads it
 *      because the choice that allowed it was made here; it never writes one. Denied, unanswered and Global Privacy Control all mean no
 *      cookie, and withdrawing consent removes it.
 *
 * NEVER OVERWRITE A KEY THE LINK ALREADY HAS. `platformJoinUrl` carries `utm_source=raaydr_site` and stays that way; a visitor's campaign is
 * added only where the link has no value of its own. (`ApplyLink` is a separate, older rule that swaps the visitor's utm set in for the
 * site's, row 9190; it runs first and this adds `ft_*` on top of whatever it produced.)
 */

export const FIRST_TOUCH_COOKIE = "raaydr_ft";
export const CARRIED_REFERRER_PARAM = "ft_ref";
export const CARRIED_PATH_PARAM = "ft_path";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
type UtmKey = (typeof UTM_KEYS)[number];

export type FirstTouch = Partial<Record<UtmKey, string>> & {
  /** A host only, `www.` dropped. Never a URL. */
  referrer?: string;
  /** A path only. No query, no fragment. */
  landing_path?: string;
  first_seen_at?: string;
  platform?: "web";
};

/** 90 days, as row 9852 sets out. */
export const FIRST_TOUCH_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;

const OWN_HOST = /(^|\.)raaydr\.com$/;
const VALUE_CAP = 100;
const PATH_CAP = 300;

/** The same trim the platform applies, so what leaves here is what it would have recorded. */
function cleanValue(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const v = raw
    .toLowerCase()
    .replace(/[^a-z0-9 _.~:/+%@!,()=-]/g, "")
    .trim()
    .slice(0, VALUE_CAP);
  return v === "" ? undefined : v;
}

/** A URL or bare host, cut to a host. `undefined` for anything else. */
export function referrerHost(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  let host: string;
  try {
    host = new URL(raw.includes("://") ? raw : `https://${raw}`).hostname.toLowerCase();
  } catch {
    return undefined;
  }
  host = host.replace(/^www\./, "");
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(host)) return undefined;
  return host.slice(0, 253);
}

/** A path with no query or fragment. `undefined` unless it starts with `/`. */
export function landingPath(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const path = raw.replace(/[?#].*$/, "");
  if (!path.startsWith("/")) return undefined;
  const cleaned = path.replace(/[^A-Za-z0-9 _.~:/+%@!,()=-]/g, "").slice(0, PATH_CAP);
  return cleaned === "" ? undefined : cleaned;
}

/**
 * The first touch a landing carries, or `null` when it carries nothing worth remembering: no utm value and no referrer from somebody
 * else's site. A visit straight to the address, or a click from one of our own pages, is not a first touch.
 */
export function firstTouchFromLanding(input: {
  landingUrl: URL;
  referrer?: string | null | undefined;
  now?: Date | undefined;
}): FirstTouch | null {
  const touch: FirstTouch = {};
  for (const key of UTM_KEYS) {
    const v = cleanValue(input.landingUrl.searchParams.get(key));
    if (v) touch[key] = v;
  }
  const host = referrerHost(input.referrer);
  if (host && !OWN_HOST.test(host)) touch.referrer = host;

  if (!UTM_KEYS.some((k) => touch[k]) && !touch.referrer) return null;

  const path = landingPath(input.landingUrl.pathname);
  if (path) touch.landing_path = path;
  touch.first_seen_at = (input.now ?? new Date()).toISOString();
  touch.platform = "web";
  return touch;
}

/**
 * The query that carries a touch through a link: the utm values, `ft_ref` and `ft_path`. Empty when there is nothing to carry, and in
 * that case there is no bare `ft_path` either.
 */
export function firstTouchQuery(touch: FirstTouch | null | undefined): URLSearchParams {
  const out = new URLSearchParams();
  if (!touch) return out;
  for (const key of UTM_KEYS) {
    const v = cleanValue(touch[key]);
    if (v) out.set(key, v);
  }
  const host = referrerHost(touch.referrer);
  if (host && !OWN_HOST.test(host)) out.set(CARRIED_REFERRER_PARAM, host);
  if (out.toString() === "") return out;
  const path = landingPath(touch.landing_path);
  if (path) out.set(CARRIED_PATH_PARAM, path);
  return out;
}

/** The three sign up doors on the platform, and nothing else on it (not `/subscription`, not `/apply/...`). */
const DOOR_HOST = "app.raaydr.com";
const DOOR_PATHS = new Set(["/signup", "/join", "/login"]);

export function isAppDoor(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "https:" && url.hostname === DOOR_HOST && DOOR_PATHS.has(url.pathname.replace(/\/+$/, ""));
  } catch {
    return false;
  }
}

/**
 * `href` with the touch added. Keys the link already has are left exactly as they are, and every other part of it (path, other query
 * keys, fragment) is untouched. A link that is not one of the three doors is returned as it was.
 */
export function withFirstTouch(href: string, touch: FirstTouch | null | undefined): string {
  if (!isAppDoor(href)) return href;
  const carry = firstTouchQuery(touch);
  if (carry.toString() === "") return href;
  const url = new URL(href);
  carry.forEach((value, key) => {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  });
  return url.toString();
}

/** The URL this document was loaded at. A client side navigation does not change it. */
function documentLandingUrl(): URL | null {
  try {
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    return entry?.name ? new URL(entry.name) : null;
  } catch {
    return null;
  }
}

/** The touch this browser tab knows, with nothing stored. `null` on the server or when there is none. */
export function firstTouchInThisDocument(now?: Date): FirstTouch | null {
  if (typeof window === "undefined") return null;
  try {
    return firstTouchFromLanding({
      landingUrl: documentLandingUrl() ?? new URL(window.location.href),
      referrer: document.referrer,
      now,
    });
  } catch {
    return null;
  }
}

/** The link a visitor follows into a door, carrying what this tab knows. Server side it is `href` unchanged. */
export function carriedDoorHref(href: string): string {
  return withFirstTouch(href, firstTouchInThisDocument());
}

/* ------------------------------------------------------------------------------------------------------------------------------------ */
/* The cookie, only for a visitor who agreed.                                                                                          */
/* ------------------------------------------------------------------------------------------------------------------------------------ */

/** The cookie value: plain JSON, URI encoded, capped so it can never pass the browser's own limit. */
export function encodeFirstTouch(touch: FirstTouch): string {
  return encodeURIComponent(JSON.stringify(touch)).slice(0, 1200);
}

/** One cookie out of `document.cookie`. */
export function readCookie(cookieString: string | null | undefined, name: string): string | null {
  if (!cookieString) return null;
  for (const part of cookieString.split(";")) {
    const at = part.indexOf("=");
    if (at < 0) continue;
    if (part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return null;
}

/** `Domain=.raaydr.com` only on raaydr.com itself: a browser refuses it elsewhere (a preview, localhost) and then the cookie would not be set at all. */
function cookieDomain(hostname: string): string {
  return OWN_HOST.test(hostname) ? "; Domain=.raaydr.com" : "";
}

/**
 * Set `raaydr_ft` if, and only if, the visitor agreed, there is a touch worth keeping, and there is no cookie already. Returns what it did,
 * so a test can say which of those stopped it.
 */
export function rememberFirstTouchIfAgreed(
  touch: FirstTouch | null,
  env: { consent: "granted" | "denied"; cookie: string; hostname: string; write: (cookie: string) => void },
): "set" | "no consent" | "nothing to keep" | "already set" {
  if (env.consent !== "granted") return "no consent";
  if (!touch) return "nothing to keep";
  if (readCookie(env.cookie, FIRST_TOUCH_COOKIE) !== null) return "already set";
  env.write(
    `${FIRST_TOUCH_COOKIE}=${encodeFirstTouch(touch)}${cookieDomain(env.hostname)}; Path=/; Max-Age=${FIRST_TOUCH_MAX_AGE_SECONDS}; SameSite=Lax; Secure`,
  );
  return "set";
}

/** Withdrawing consent takes the cookie away with it. */
export function forgetFirstTouch(env: { hostname: string; write: (cookie: string) => void }): void {
  env.write(`${FIRST_TOUCH_COOKIE}=${cookieDomain(env.hostname)}; Path=/; Max-Age=0; SameSite=Lax; Secure`);
}

/** The browser wiring for the two functions above. Never throws: a blocked cookie jar is not a reason to break a page. */
export function syncFirstTouchCookie(): void {
  if (typeof window === "undefined") return;
  try {
    const env = {
      cookie: document.cookie,
      hostname: window.location.hostname,
      write: (c: string) => {
        document.cookie = c;
      },
    };
    if (effectiveConsent() === "granted") {
      rememberFirstTouchIfAgreed(firstTouchInThisDocument(), { ...env, consent: "granted" });
    } else if (readCookie(env.cookie, FIRST_TOUCH_COOKIE) !== null) {
      forgetFirstTouch(env);
    }
  } catch {
    /* cookies blocked: the links still carry the touch */
  }
}
