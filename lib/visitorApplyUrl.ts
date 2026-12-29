import { readAttribution, type Attribution } from "@/lib/attribution";

/*
 * THE APPLY LINKS CARRY THE VISITOR'S OWN UTMs (board rows 9187 and 9190, Ric, 26 December).
 *
 * `applyUrl` in `lib/siteConfig.ts` hardcodes `utm_source=raaydr_site&utm_medium=web&...`, which is the right
 * answer for a visitor who walked in with nothing. For one who came from a paid ad it was wrong: a
 * producer or tastemaker who applied from a Meta ad was recorded on the platform as coming from the
 * site, and the ad got no credit for the application it paid for.
 *
 * THE RULE, in one line: if the visitor arrived with ANY `utm_*`, the apply link carries THEIRS, all of
 * them and none of ours; only a visitor who arrived with none gets the site's tags. Mixing the two would
 * write a campaign name from one source against a medium from another, which reads as a real row and is
 * not one, so the site's own set is dropped whole rather than topped up.
 *
 * WHERE THEIRS COME FROM, in order: this page's own address (so it works with sessionStorage blocked), then
 * the attribution `AttributionCapture` stored on the first page of the visit (so it works after the visitor
 * has clicked from the ad's landing page to another page). Values go through the same `clean` that the
 * waitlist uses, so what reaches the platform is what the waitlist would have recorded.
 */

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const LOWERCASED = new Set<string>(["utm_source", "utm_medium"]);

/** Same trimming as `lib/attribution`'s `clean`: nothing outside a plain tag, 200 characters at most. */
function clean(value: string, key: string): string | undefined {
  const stripped = value
    .replace(/[^A-Za-z0-9._~%+ -]/g, "")
    .trim()
    .slice(0, 200);
  if (!stripped) return undefined;
  return LOWERCASED.has(key) ? stripped.toLowerCase() : stripped;
}

/** The visitor's UTMs, or `null` when they arrived with none. Pure: the caller supplies both sources. */
export function visitorUtms(search: string, stored: Attribution): Record<string, string> | null {
  const fromUrl = new URLSearchParams(search);
  const found: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const raw = fromUrl.get(key);
    const value = raw ? clean(raw, key) : undefined;
    if (value) found[key] = value;
  }
  if (Object.keys(found).length > 0) return found;

  for (const key of UTM_KEYS) {
    const value = stored[key];
    if (value) found[key] = value;
  }
  return Object.keys(found).length > 0 ? found : null;
}

/**
 * `base` with the visitor's UTMs in place of the site's, or `base` untouched when they arrived with none.
 * Only the `utm_*` keys are replaced; any other parameter on `base` stays.
 */
export function withVisitorUtms(base: string, search: string, stored: Attribution): string {
  const utms = visitorUtms(search, stored);
  if (!utms) return base;
  const url = new URL(base);
  for (const key of UTM_KEYS) url.searchParams.delete(key);
  for (const [key, value] of Object.entries(utms)) url.searchParams.set(key, value);
  return url.toString();
}

/** The same, read from this browser. Server side, and anywhere storage throws, it returns `base`. */
export function visitorApplyUrl(base: string): string {
  if (typeof window === "undefined") return base;
  try {
    return withVisitorUtms(base, window.location.search, readAttribution());
  } catch {
    return base;
  }
}
