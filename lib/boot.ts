import { AUDIENCE_PATHS } from "./audiencePaths";
import { TRACKING_PATHS } from "./trackingPaths";

/**
 * What runs before first paint, and when the opening plays.
 *
 * THE CREAM CURTAIN IS GONE (row 9331 item 1, Ric 26 December 18:19). This file used to hold a first-load
 * curtain: a cream panel with the ink wordmark that covered every page that was not the home page or an
 * audience page for up to 3.8 seconds, and a longer lockup version of it on the first load of a session. Ric
 * read that as "the opening" on About, The Pulse and the rest, and it is not the opening he signed off. The
 * ground of the opening is black and nothing on the site is off white while it plays, so the curtain, its
 * markup (`BootScreen`) and its stylesheet are deleted rather than hidden. Row 9326 had also found it holding
 * `/about` for a few seconds before any content, which a page painted at once does not do.
 *
 * WHAT IS LEFT is the motion stamp below, which is not about the curtain at all, and the rule for when the
 * locked opening (`public/site-v2/opening.html`, `docs/design/opening/locked.md` in raaydr-platform, v1.0,
 * 17 December 2026) plays on the home page, once per session. See `shouldPlayHomeOpening`.
 *
 * IT PLAYS ON THE HOME PAGE ONLY (row 9338, Riz). It played over About, The Pulse and the rest for one commit, and
 * on a Pulse post that cost 16 Lighthouse points and 5 s of blocking time, on the pages search and AI tools send
 * people to. `SiteOpening` is deleted.
 */

/**
 * `data-motion="on"` on <html> means: this document will run its scroll-driven
 * sequences. JavaScript is on (nothing else sets this) and the reader has not
 * asked for reduced motion.
 *
 * It exists so CSS can reserve the height those sequences will take before
 * their effects have run. The pledge timeline is the case that made it
 * necessary: served, it is a 547px swipe rail on a phone, and the moment its
 * effect upgrades it to a scroll-driven sticky sequence it becomes four
 * viewports, 2680px, measured. Everything below it moves down by 2133px, and
 * because `body` sets `overflow-anchor: none` the browser does not compensate,
 * so a reader who has already started scrolling is shoved that far back toward
 * the top of the page. That is the "it drags you back up" report.
 *
 * A media query alone cannot answer this, because the other half of the
 * question is whether script will run at all: a visitor with no JavaScript
 * keeps the rail and must keep the rail's height with it. So it is stamped
 * here, from script, before anything is painted.
 */
export const MOTION_ATTR = "data-motion";

/** The only thing the pre-paint script does now. It is plain script, in <head>, before anything is painted. */
export const MOTION_PREPAINT_SCRIPT = `(function(){try{
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced)document.documentElement.setAttribute('${MOTION_ATTR}','on');
}catch(e){}})();`;

/** sessionStorage key: set at the START of the opening, so a refresh does not replay it. */
export const OPENING_STORAGE_KEY = "raaydr-opening";
/** `?opening=1` replays it, for reviewing it. */
export const OPENING_REPLAY_PARAM = "opening";
/** The opening's own file. It is the same one the home page plays. */
export const OPENING_SRC = "/site-v2/opening.html";
/** A page that has not finished its opening this long after it started gives up on it. The opening runs about 5 seconds. */
export const OPENING_FAILSAFE_MS = 9000;

/** The home page and the short paths that render it (lib/trackingPaths.ts). The opening belongs to these and to no other page. */
export const HOME_PATHS: readonly string[] = ["/", ...Object.keys(TRACKING_PATHS), ...AUDIENCE_PATHS];

export type OpeningInput = {
  search: string;
  hash: string;
  reducedMotion: boolean;
  /** `sessionStorage`, or `null` where it is blocked */
  storage: Pick<Storage, "getItem" | "setItem"> | null;
};

/**
 * Does the locked opening play on the home page now? Only on the FIRST visit of a session, or with `?opening=1`.
 * Never under reduced motion and never for a link to a part of a page (`#hash`). The opening plays on the home page
 * and nowhere else (row 9338): inner pages, Pulse posts above all, simply load. The flag is set now, at the start,
 * so a refresh at one second does not play it again. Where storage is blocked there is no way to know it has
 * played, so the home page plays it, as it did before a session flag existed.
 */
export function shouldPlayHomeOpening({ search, hash, reducedMotion, storage }: OpeningInput): boolean {
  if (reducedMotion || hash !== "") return false;
  const replay = new RegExp(`[?&]${OPENING_REPLAY_PARAM}=1(&|$)`).test(search);
  try {
    if (!storage) return true;
    if (!replay && storage.getItem(OPENING_STORAGE_KEY)) return false;
    storage.setItem(OPENING_STORAGE_KEY, "1");
  } catch {
    return true;
  }
  return true;
}
