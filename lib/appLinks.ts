import { SITE_URL } from "./site";

/*
 * ONE PLACE FOR THE TWO STORE LINKS (Ric, 29 December 2026 12:03, board row 9789).
 *
 * RAAYDR is live in both stores: App Store (RAAYDR: Music Streaming, RAAYDR LIMITED) and Google Play
 * (RAAYDR, RAAYDR LIMITED). Checked by Riz at 12:05 by fetching both listings. Every "Get the app" button,
 * store badge and logo on the site reads its address from here, so the two URLs are never typed twice and
 * `app-links.test.ts` fails on a store address anywhere else.
 *
 * TRACKING (row 9789 item 5). Apple reads `ct` (campaign token), Google Play reads `referrer`, which carries
 * the UTM set URL encoded. Both name the PLACEMENT, so a download can be traced to the header, the footer,
 * the hero, the join band or the pocket section.
 */

export const APP_STORE_URL = "https://apps.apple.com/gb/app/raaydr-music-streaming/id6828982577";
export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.raaydr.app";

/** Where on the site a link sits. It becomes `ct=raaydr_site_<placement>` and `utm_content=<placement>`. */
export type AppPlacement = "header" | "menu" | "hero" | "join_band" | "pocket" | "footer";

export function appStoreUrl(placement: AppPlacement): string {
  return `${APP_STORE_URL}?ct=raaydr_site_${placement}`;
}

export function googlePlayUrl(placement: AppPlacement): string {
  const referrer = `utm_source=raaydr_site&utm_medium=web&utm_campaign=get_app&utm_content=${placement}`;
  return `${GOOGLE_PLAY_URL}&referrer=${encodeURIComponent(referrer)}`;
}

/** Which store a single "Get the app" button should open: iPhone and iPad go to Apple, Android to Google, anything else to neither. */
export function storeForDevice(userAgent: string, maxTouchPoints: number): "apple" | "google" | null {
  if (/android/i.test(userAgent)) return "google";
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "apple";
  /* iPadOS asks for the desktop site and says Macintosh, so the touch screen is what gives it away */
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return "apple";
  return null;
}

/** The app as search and answer engines read it. Both store pages are listed. No ratings and no counts: nothing here is measured. */
export const mobileApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  "@id": `${SITE_URL}/#app`,
  name: "RAAYDR: Music Streaming",
  url: SITE_URL,
  applicationCategory: "MusicApplication",
  operatingSystem: "iOS, Android",
  publisher: { "@id": `${SITE_URL}/#organization` },
  downloadUrl: [APP_STORE_URL, GOOGLE_PLAY_URL],
  installUrl: [APP_STORE_URL, GOOGLE_PLAY_URL],
  sameAs: [APP_STORE_URL, GOOGLE_PLAY_URL],
};
