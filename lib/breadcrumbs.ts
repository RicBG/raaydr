/*
 * THE BREADCRUMB FOR A PATH (row 9786 part C). One table, read by the `BreadcrumbJsonLd` the root layout draws, so every page that has a
 * place in the site carries a BreadcrumbList without each page building its own. The names are the ones the nav, footer and headings use.
 *
 * A path with no entry here gets no breadcrumb: the home page (a list of one says nothing), the campaign paths (`/ig`, `/tt` and the rest,
 * which are noindex copies of the home page) and anything unknown. A Pulse post is Home, Blog, the post's own title, which the layout hands
 * over as `postTitles`.
 */
export const BREADCRUMB_NAMES: Record<string, string> = {
  "/about": "About",
  "/how-it-works": "How it works",
  "/for-listeners": "For listeners",
  "/artists": "For artists",
  "/producers": "For producers",
  "/songwriters": "For songwriters",
  "/tastemakers": "For tastemakers",
  "/help": "Help",
  "/contact": "Contact",
  "/pulse": "Blog",
  "/privacy": "Privacy policy",
  "/terms": "Terms of service",
  "/website-terms": "Website terms",
  "/cookies": "Cookie policy",
  "/tools/streaming-royalty-calculator": "Streaming royalty calculator",
  "/tools/referral-calculator": "Referral calculator",
};

export function breadcrumbTrail(pathname: string, postTitles: Record<string, string>): { name: string; path: string }[] | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const home = { name: "RAAYDR", path: "/" };
  const own = BREADCRUMB_NAMES[path];
  if (own) return [home, { name: own, path }];
  const post = /^\/pulse\/([^/]+)$/.exec(path);
  if (post && postTitles[post[1]]) {
    return [home, { name: BREADCRUMB_NAMES["/pulse"], path: "/pulse" }, { name: postTitles[post[1]], path }];
  }
  return null;
}
