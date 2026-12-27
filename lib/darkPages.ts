/**
 * The inner pages that are black, not bone (row 9331 items 3 and 4, Ric 26 December 18:19: "About, default dark",
 * "Pulse index and posts: dark"). About, The Pulse and every post. Everything else on the site that is not the home page
 * or an audience page keeps the page ground it had.
 *
 * Row 9343 (Ric, 26 December 22:13, "we've missed the legal pages"): the text pages are black too. Terms, Privacy, Cookies, Website
 * terms, Contact and Help (which shares the legal layout). Their words are untouched; only the ground and the head move.
 *
 * Both the page (`main.v2p.dk`, set by the page itself) and the navigation (`PageHeader`, which reads this) follow it, so
 * there is one list and the nav can never be ink on black.
 */
export const DARK_TEXT_PATHS = ["/terms", "/privacy", "/cookies", "/website-terms", "/contact", "/help"] as const;

export function isDarkPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const bare = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (
    bare === "/about" ||
    bare === "/how-it-works" ||
    bare === "/pulse" ||
    bare.startsWith("/pulse/") ||
    (DARK_TEXT_PATHS as readonly string[]).includes(bare)
  );
}
