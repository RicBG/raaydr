import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getAllSlugs } from "@/lib/pulse";
import sitemap from "./sitemap";

/*
 * ROW 9257, "NOTHING LOST WHEN THE SITE SWITCHES": every URL in today's live sitemap keeps answering, and the new sitemap lists only URLs
 * that answer. This list is the live sitemap as it stood on `origin/main` on 26 December 2026 (fetched from a build of it, 14 pages and
 * the Pulse posts). It is frozen on purpose: a page that is renamed or dropped has to be moved here deliberately, as a redirect.
 *
 * THE REDIRECT MAP, in full. Exactly one live URL moves:
 *   /producers-songwriters  ->  /producers   (permanent redirect, query string kept; `app/producers-songwriters/page.tsx`)
 * Every other live URL answers 200 at the same address. The new pages (/producers, /songwriters, /contact) answered 404 on live.
 */
const LIVE_STATIC = [
  "/",
  "/about",
  "/artists",
  "/producers-songwriters",
  "/tastemakers",
  "/for-listeners",
  "/privacy",
  "/terms",
  "/website-terms",
  "/cookies",
  "/help",
  "/pulse",
  "/tools/streaming-royalty-calculator",
  "/tools/referral-calculator",
] as const;
const REDIRECTED: Record<string, string> = { "/producers-songwriters": "/producers" };
const root = import.meta.dirname;
const routeFile = (path: string) => join(root, path === "/" ? "" : path, "page.tsx");

describe("every URL in today's live sitemap still answers", () => {
  for (const path of LIVE_STATIC) {
    it(`${path} has a page${REDIRECTED[path] ? ` that redirects permanently to ${REDIRECTED[path]}` : ""}`, () => {
      expect(existsSync(routeFile(path))).toBe(true);
      if (REDIRECTED[path]) {
        const src = readFileSync(routeFile(path), "utf8");
        expect(src).toContain("permanentRedirect");
        expect(src).toContain(`"${REDIRECTED[path]}"`);
        expect(existsSync(routeFile(REDIRECTED[path]))).toBe(true);
      }
    });
  }

  it("every Pulse post is generated at its own slug", () => {
    expect(getAllSlugs().length).toBeGreaterThanOrEqual(15);
    expect(existsSync(join(root, "pulse/[slug]/page.tsx"))).toBe(true);
    expect(readFileSync(join(root, "pulse/[slug]/page.tsx"), "utf8")).toContain("dynamicParams = false");
  });
});

describe("the sitemap lists only URLs that answer, and every live URL that still answers 200", () => {
  const listed = new Set(sitemap().map((e) => new URL(e.url).pathname));

  it("lists every live URL except the one that now redirects, and lists the new pages", () => {
    for (const path of LIVE_STATIC) {
      if (REDIRECTED[path]) expect(listed.has(path)).toBe(false);
      else expect(listed.has(path)).toBe(true);
    }
    for (const path of ["/producers", "/songwriters", "/contact"]) expect(listed.has(path)).toBe(true);
    for (const slug of getAllSlugs()) expect(listed.has(`/pulse/${slug}`)).toBe(true);
  });

  it("lists nothing without a page", () => {
    for (const path of listed) {
      if (path.startsWith("/pulse/")) continue;
      if (path.startsWith("/inside/")) {
        expect(existsSync(join(root, "inside/[feature]/page.tsx")), path).toBe(true);
        continue;
      }
      expect(existsSync(routeFile(path)), path).toBe(true);
    }
  });
});

describe("the social tracking routes keep serving the home page", () => {
  for (const path of ["/dm", "/em", "/fb", "/ig", "/li", "/th", "/tt"]) {
    it(`${path} re-exports the home page and its tracking metadata`, () => {
      const src = readFileSync(routeFile(path), "utf8");
      expect(src).toContain('export { default } from "../page"');
      expect(src).toContain("trackingPathMetadata");
    });
  }
});
