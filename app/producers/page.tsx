import type { Metadata } from "next";
import AudienceV2 from "@/components/site-v2/audience/AudienceV2";
import { AUDIENCES } from "@/components/site-v2/audience/audienceData";
import { pageMetadata } from "@/lib/seo";

/*
 * Site v2, prototype v0.21 (board row 8820). Every word and figure on this page is in
 * `components/site-v2/audience/audienceData.ts`; the page is drawn by `AudienceV2`.
 */
const audience = AUDIENCES.producers;

/*
 * Row 9303 item 6: `/producers` is where the old `/producers-songwriters` page now lives (308), so it carries that
 * page's title and meta description word for word, as they were before site v2 (`7b1df70^`). The on-page copy
 * still comes from `audienceData.ts`; only the search listing is kept.
 */
export const metadata: Metadata = pageMetadata({
  title: "Royalty Splits for Producers and Songwriters | RAAYDR",
  description:
    "The split is built in, not begged for. When a record you helped make earns, your share arrives automatically.",
  path: audience.route,
});

export default function Page() {
  return <AudienceV2 audience={audience} />;
}
