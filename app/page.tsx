import SiteHome from "@/components/site-v2/SiteHome";

/*
 * THE HOME PAGE IS BEING REPLACED, in steps, by the signed off prototype v0.21 (board rows 8789 and
 * 8803, branch `deuce/site-v2`). Step 1 is the stage, the opening, the logo flight and the hero.
 * The sections of the old home page are still in `components/sections`, unused, until the last
 * step removes them; this branch does not merge before then.
 */
export default function Home() {
  return <SiteHome />;
}
