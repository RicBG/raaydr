import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  APP_STORE_URL,
  GOOGLE_PLAY_URL,
  appStoreUrl,
  googlePlayUrl,
  mobileApplicationSchema,
  storeForDevice,
} from "./appLinks";

/* Row 9789 (Ric, 29 December 2026): both apps are in the stores, and every get the app control opens the real listing. */
const root = join(__dirname, "..");

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) sources(path, out);
    else if (/\.(tsx?|css)$/.test(name) && !/\.test\./.test(name)) out.push(path);
  }
  return out;
}

describe("the store addresses", () => {
  it("are the live App Store and Google Play listings", () => {
    expect(APP_STORE_URL).toBe("https://apps.apple.com/gb/app/raaydr-music-streaming/id6828982577");
    expect(GOOGLE_PLAY_URL).toBe("https://play.google.com/store/apps/details?id=com.raaydr.app");
  });

  it("are typed in one file and nowhere else", () => {
    const hits = ["app", "components", "lib"]
      .flatMap((d) => sources(join(root, d)))
      .filter((f) => /apps\.apple\.com|play\.google\.com/.test(readFileSync(f, "utf8")))
      .map((f) => f.slice(root.length + 1));
    expect(hits).toEqual(["lib/appLinks.ts"]);
  });

  it("carry the placement: ct for Apple, an encoded referrer for Google", () => {
    expect(appStoreUrl("header")).toBe(`${APP_STORE_URL}?ct=raaydr_site_header`);
    expect(googlePlayUrl("footer")).toBe(
      `${GOOGLE_PLAY_URL}&referrer=utm_source%3Draaydr_site%26utm_medium%3Dweb%26utm_campaign%3Dget_app%26utm_content%3Dfooter`,
    );
  });
});

describe("a single Get the app button", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1";
  const android = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36";
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15";
  const windows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36";

  it("opens the App Store on iPhone and on an iPad that says Macintosh", () => {
    expect(storeForDevice(iphone, 5)).toBe("apple");
    expect(storeForDevice(mac, 5)).toBe("apple");
  });
  it("opens Google Play on Android", () => {
    expect(storeForDevice(android, 5)).toBe("google");
  });
  it("guesses nothing on a desktop, so it scrolls to both badges", () => {
    expect(storeForDevice(mac, 0)).toBeNull();
    expect(storeForDevice(windows, 0)).toBeNull();
  });
});

describe("the pages", () => {
  const read = (p: string) => readFileSync(join(root, p), "utf8");

  it("RAAYDR in your pocket links both badges, in a new tab, and no longer says the apps are coming soon", () => {
    const src = read("components/site-v2/Pocket.tsx");
    expect(src).toContain('href={appStoreUrl("pocket")}');
    expect(src).toContain('href={googlePlayUrl("pocket")}');
    expect(src.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(src).not.toMatch(/apps are coming soon/i);
    expect(src).toContain("Desktop app coming soon");
  });

  it.each([
    ["components/site-v2/SiteNav.tsx", ["header", "menu"]],
    ["components/site-v2/SiteHome.tsx", ["hero"]],
    ["components/site-v2/JoinBand.tsx", ["join_band"]],
    ["components/site-v2/SiteFooter.tsx", ["footer"]],
  ])("%s has no bare link to #appb, only the device aware button", (file, placements) => {
    const src = read(file);
    expect(src).not.toMatch(/href="\/#appb"/);
    for (const p of placements) expect(src).toContain(`placement="${p}"`);
  });

  it("the app is in the site wide schema with both store pages", () => {
    expect(mobileApplicationSchema["@type"]).toBe("MobileApplication");
    expect(mobileApplicationSchema.downloadUrl).toEqual([APP_STORE_URL, GOOGLE_PLAY_URL]);
    expect(read("app/layout.tsx")).toContain("<JsonLd data={mobileApplicationSchema} />");
  });
});
