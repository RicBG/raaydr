/**
 * The five audience pages of the new site (prototype v0.21, board rows 8789, 8820 and 8828).
 *
 * They draw their own navigation and their own footer, exactly as the home page does, so the site's
 * older header, older footer and first-load curtain stand down on them. One list, so the three
 * places that gate on it (`components/Nav.tsx`, the footer gate in `app/layout.tsx` and
 * `lib/boot.ts`) cannot name different pages. `components/LenisProvider.tsx` lists the same six
 * paths with the home page, and `lib/audiencePaths.test.ts` fails if the two lists disagree.
 */
export const AUDIENCE_PATHS = [
  "/for-listeners",
  "/artists",
  "/tastemakers",
  "/producers",
  "/songwriters",
] as const;

/** True on one of the five audience pages. A trailing slash is the same page. */
export function isAudiencePath(pathname: string | null): boolean {
  if (pathname === null) return false;
  const bare = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return (AUDIENCE_PATHS as readonly string[]).includes(bare);
}
