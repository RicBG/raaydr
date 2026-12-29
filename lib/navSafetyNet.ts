/*
 * ROW 9651 ITEM B. Going from one audience page to /artists was reported to take long, then show nothing, with only a reload
 * showing the page. A reload is a plain page load, which always works, so the safety net is to do that for the visitor.
 *
 * Two cases, both falling back to a full page load of the address that was asked for:
 * 1. A link was followed and the address has not changed within NAV_STALL_MS: the page change is stuck.
 * 2. The address changed but, NAV_BLANK_CHECK_MS later, the page's `<main>` holds almost no text: the page is blank.
 *    Once per address per tab (a reload that is still blank is not retried in a loop).
 *
 * The decisions are here, pure, so a test can read them; the listeners are in `components/NavSafetyNet.tsx`.
 */
export const NAV_STALL_MS = 6000;
export const NAV_BLANK_CHECK_MS = 2500;
/** A page whose main content reads fewer characters than this is blank for a reader. The shortest real page has hundreds. */
export const BLANK_TEXT_CHARS = 40;

/**
 * The address a click should be watched for, or null. Only a link to ANOTHER page of this site is watched: same page links
 * (anchors, the hash handler), other sites, new tabs, downloads and modified clicks are the browser's own business.
 */
export function watchedNavigation(input: {
  href: string;
  currentHref: string;
  target?: string | null;
  download?: boolean;
  button: number;
  modified: boolean;
}): string | null {
  if (input.button !== 0 || input.modified || input.download) return null;
  if (input.target && input.target !== "_self") return null;
  let to: URL;
  let from: URL;
  try {
    to = new URL(input.href, input.currentHref);
    from = new URL(input.currentHref);
  } catch {
    return null;
  }
  if (to.origin !== from.origin) return null;
  if (to.pathname === from.pathname) return null;
  return to.href;
}

/** True when the page reads as blank. `null` means there is no `<main>` to judge, which is not blank. */
export function isBlankPage(mainText: string | null): boolean {
  if (mainText === null) return false;
  return mainText.trim().length < BLANK_TEXT_CHARS;
}

/** sessionStorage key that remembers a blank-page reload was already tried for this address. */
export const blankReloadKey = (pathname: string) => `raaydr-blank-reload:${pathname}`;
