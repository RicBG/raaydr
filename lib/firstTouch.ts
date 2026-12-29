/*
 * WHERE A VISITOR CAME FROM, carried into the app's sign up doors (board rows 9880, 9905 and 9974, Riz, 29 December 2026).
 *
 * From 1 January everybody makes an account directly at app.raaydr.com, and the waitlist, which was the only place a utm source was ever
 * kept, is retired. The platform records `first_touch` at sign up (raaydr-platform #1373, `apps/web/src/lib/first-touch.ts`); this is the
 * raaydr.com half that hands it the source. The shape is `firstTouchQuery` in that file, restated here rather than imported because the two
 * repositories do not share code.
 *
 * NOTHING IS STORED. The touch is worked out from the URL this document was loaded at (the navigation entry, which survives client side
 * navigation) and `document.referrer`, and written into the link itself: the five `utm_*` keys, `ft_ref` (the outside site's host) and
 * `ft_path` (the landing path). Nothing is written to the device, so this is outside PECR and Rulebook G4-16. There is deliberately NO
 * cookie: the cookie policy does not name one, so none is set (row 9974, which took the earlier `raaydr_ft` cookie out of this change).
 *
 * THE VISITOR'S OWN CAMPAIGN WINS (row 9974, replacing the "never overwrite" line of row 9880). The point of the touch is to know which
 * channel brought somebody. A person who taps an Instagram ad, lands on raaydr.com and clicks Join must be recorded as Instagram, not as
 * the site's own `utm_source=raaydr_site`.
 *
 *   - Arrived WITH any utm value: the link's five utm keys are dropped and the visitor's are written in their place, as a set, so a
 *     campaign from one source is never written against a medium from another. This is the rule `ApplyLink` already follows
 *     (`lib/visitorApplyUrl.ts`, row 9190).
 *   - Arrived with NONE: the link keeps its own `raaydr_site` set untouched, and `ft_ref` says which outside site sent them.
 *   - `ft_ref` and `ft_path` are only added where the link has none; every other part of the link (path, other keys, fragment) is untouched.
 */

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
 * `href` with the touch added. If the visitor arrived with any utm value, the link's own five utm keys are dropped and theirs written in
 * their place, as a set and never mixed (row 9974). If they arrived with none, the link's utm keys stay as they are. `ft_ref` and `ft_path`
 * go on only where the link has none. Every other part of the link (path, other query keys, fragment) is untouched, and a link that is not
 * one of the three doors is returned as it was.
 */
export function withFirstTouch(href: string, touch: FirstTouch | null | undefined): string {
  if (!isAppDoor(href)) return href;
  const carry = firstTouchQuery(touch);
  if (carry.toString() === "") return href;
  const url = new URL(href);
  if (UTM_KEYS.some((k) => carry.has(k))) {
    for (const k of UTM_KEYS) url.searchParams.delete(k);
    for (const k of UTM_KEYS) {
      const v = carry.get(k);
      if (v) url.searchParams.set(k, v);
    }
  }
  for (const k of [CARRIED_REFERRER_PARAM, CARRIED_PATH_PARAM]) {
    const v = carry.get(k);
    if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  }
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
