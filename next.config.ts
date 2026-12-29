import type { NextConfig } from "next";

/**
 * The four response headers every page carries (board rows 6606, 6610, 6618:
 * Raph's sweep proved app.raaydr.com could be put in somebody else's iframe,
 * and raaydr.com sent none of these either).
 *
 * `frame-ancestors 'none'` is the modern frame ban and `X-Frame-Options: DENY`
 * is the same ban for a browser that predates it, so both ship. Neither is a
 * full Content-Security-Policy: that was ruled out on row 6610 ("don't do a
 * full CSP"), because a half-measured policy breaks a page in ways nothing
 * here would notice before a visitor did.
 *
 * Exported so `lib/security-headers.test.ts` can read them without starting a
 * server. A header nobody asserts is one a later edit removes in silence.
 */
export const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/**
 * ONE FILE MAY BE FRAMED, BY THIS SITE ONLY. Board rows 8789 and 8803.
 *
 * The new home page plays the signed off opening animation from `public/site-v2/opening.html`
 * inside an iframe, which is how prototype v0.21 builds it. `frame-ancestors 'none'` above
 * blocks even our own page from framing it, so the opening was a blank black screen. This
 * rule sends the same headers with the two framing ones set to `SAMEORIGIN` / `'self'`, for that
 * single path and nothing else: no other page, and nobody else's site, can frame it, and nothing else on raaydr.com
 * can be framed by anybody. Raph should look at this one.
 */
export const openingFrameSource = "/site-v2/opening.html";
/**
 * Every path EXCEPT that one. Measured on 22 December: with both rules matching, the first one's
 * headers won and the file was still sent `DENY`, so the site wide rule has to stop matching it.
 */
export const siteWideSource = "/((?!site-v2/opening\\.html$).*)";
export const openingFrameHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  ...securityHeaders.filter(
    (h) => h.key !== "X-Frame-Options" && h.key !== "Content-Security-Policy",
  ),
];

const nextConfig: NextConfig = {
  // `experimental.viewTransition` is gone: Next 16.3.0 removed the flag as
  // inert and its docs now say view transitions need no configuration.
  // components/RouteTransition.tsx is still what puts a <ViewTransition> in
  // the tree.
  images: {
    // Serve modern formats from next/image — AVIF first, WebP fallback. Cuts
    // image bytes substantially versus the source PNG/JPG.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    // Two rules that never both match: the site wide one skips the opening's path, and the
    // exception covers exactly that path.
    return [
      { source: siteWideSource, headers: securityHeaders },
      { source: openingFrameSource, headers: openingFrameHeaders },
    ];
  },
};

export default nextConfig;
