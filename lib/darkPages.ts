/**
 * The inner pages that are black, not bone (row 9331 items 3 and 4, Ric 26 December 18:19: "About, default dark",
 * "Pulse index and posts: dark"). About, The Pulse and every post. Everything else on the site that is not the home page
 * or an audience page keeps the page ground it had.
 *
 * Both the page (`main.v2p.dk`, set by the page itself) and the navigation (`PageHeader`, which reads this) follow it, so
 * there is one list and the nav can never be ink on black.
 */
export function isDarkPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === "/about" || pathname === "/pulse" || pathname.startsWith("/pulse/");
}
