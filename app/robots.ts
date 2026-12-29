import type { MetadataRoute } from "next";
import { AI_CRAWLERS } from "@/lib/aiCrawlers";
import { SITE_URL } from "@/lib/site";

/*
 * Everything is crawlable, and the AI search and answer crawlers are named so that nobody has to wonder whether "*" covers them (row 9786
 * part C, Ric: "so we're being found for LLMs"). Each of them is allowed the whole site; nothing here narrows an existing route.
 *
 * The campaign paths (`/ig`, `/tt`, `/li`, `/fb`, `/em`, `/dm`, `/th`) are NOT disallowed: they carry `noindex, follow` in their own metadata, and a
 * crawler can only obey a noindex it is allowed to fetch. Disallowing them here would let them stay in an index by link alone.
 */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
