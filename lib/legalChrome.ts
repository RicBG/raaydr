/*
 * Pages that are shown inside the iOS app's in-app browser as legal text, and
 * so carry no way out to prices, sign up, the waitlist or a sign in.
 *
 * Board row 7729, Riz, 10 December 2026: a reviewer opening Terms or Privacy
 * from the app was two taps from the £6.99 and £9.99 listener prices and a
 * sign in outside the app. The two pages keep the RAAYDR wordmark (not a link)
 * and the four legal links, and nothing else. The prices inside the terms text
 * are legal content and stay.
 *
 * Website terms and Cookie policy are NOT in this list: the ruling named two
 * pages. Adding one is a line here, and the test fails if a listed page gains
 * a link out.
 */
export const LEGAL_ONLY_PATHS = ["/terms", "/privacy", "/help"] as const;

/*
 * ROW 9636 (Ric, 28 December 2026, 17:07): "make sure that we don't undo the stuff for Apple reviewers", and at 15:47
 * every legal page on raaydr.com should lead back to the site. Both are true at once because the apps open these pages
 * with a marker, `?app=1` (apps/mobile `legalPageUrl()`, Donny's PR #1360), and the website can tell the two visitors apart.
 *
 * `LEGAL_FULL_CHROME_ON_WEB` is the ONE switch. While it is false, /terms, /privacy and /help are legal only for everybody,
 * which is row 7729 exactly as it was (and, since row 9649, /help too, because the app's Help screen opens it). While it
 * is true, the legal only header and footer show only when the marker is on the address, and everyone else gets the full
 * site header, footer and the legal switcher like the other legal pages.
 *
 * RIZ FLIPS IT, NOT A BUILDER, and only after the NEXT STORE BUILDS (iOS and Android) carry the marker natively (row 9649
 * answer 2). An over the air update leaves a window for an install that has not fetched it yet. A reviewer on a build that
 * sends no marker would otherwise land on the full site. Row 9648 lists which builds send it today: none.
 */
export const LEGAL_FULL_CHROME_ON_WEB = false;

/** The marker the apps add to a legal page address. Same words as apps/mobile `APP_MARKER_PARAM` and `APP_MARKER_VALUE`. */
export const APP_MARKER_PARAM = "app";
export const APP_MARKER_VALUE = "1";

/** True when a query string (`?app=1&x=y`, or without the question mark) carries the app marker. */
export function hasAppMarker(search: string | null | undefined): boolean {
  if (!search) return false;
  return new URLSearchParams(search).get(APP_MARKER_PARAM) === APP_MARKER_VALUE;
}

/** True for a legal only page, with or without a trailing slash. */
export function isLegalOnlyPath(pathname: string | null): boolean {
  if (pathname === null) return false;
  const bare = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (LEGAL_ONLY_PATHS as readonly string[]).includes(bare);
}

/**
 * Whether a page shows the legal only header and footer. With the switch off that is every legal only page. With it on, only
 * when the marker is present. The switch is a parameter so both states are tested without editing the constant.
 */
export function showsLegalOnlyChrome(
  pathname: string | null,
  marked: boolean,
  fullChromeOnWeb: boolean = LEGAL_FULL_CHROME_ON_WEB,
): boolean {
  if (!isLegalOnlyPath(pathname)) return false;
  return fullChromeOnWeb ? marked : true;
}

/** Adds the marker to an internal address when the visitor arrived with it, so a tap between legal pages keeps it. A
 *  `#section` stays last; an address that already carries a query keeps it. */
export function withAppMarker(href: string, marked: boolean): string {
  if (!marked || !href.startsWith("/") || hasAppMarker(href.split("#")[0].split("?")[1])) return href;
  const [rest, hash] = href.split("#");
  const joined = rest.includes("?") ? `${rest}&` : `${rest}?`;
  return `${joined}${APP_MARKER_PARAM}=${APP_MARKER_VALUE}${hash === undefined ? "" : `#${hash}`}`;
}

/** The four legal pages, in the order the footer lists them. One list. */
export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms of service" },
  { href: "/website-terms", label: "Website terms" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/cookies", label: "Cookie policy" },
] as const;

/*
 * The three facts a UK company's website has to carry. Read off the Companies
 * House register for company 17418893 on 26 August 2026 by `claude-chat`; read
 * them at the register again before changing them rather than trusting this
 * file. The registered office is a service address and is published on purpose.
 * Lives here so the full footer and the legal only footer cannot drift apart.
 */
export const REGISTRATION =
  "RAAYDR LIMITED is a company registered in England and Wales, company number 17418893. Registered office: 66 Paul Street, London, England, EC2A 4NA.";
