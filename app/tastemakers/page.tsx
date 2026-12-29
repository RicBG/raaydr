import type { Metadata } from "next";
import AudienceV2 from "@/components/site-v2/audience/AudienceV2";
import { AUDIENCES } from "@/components/site-v2/audience/audienceData";
import { pageMetadata } from "@/lib/seo";

/*
 * Site v2, prototype v0.21 (board row 8820). Every word and figure on this page is in
 * `components/site-v2/audience/audienceData.ts`; the page is drawn by `AudienceV2`.
 */
const audience = AUDIENCES.tastemakers;

export const metadata: Metadata = pageMetadata({
  title: "RAAYDR for Tastemakers: Back music early. Earn for your taste.",
  description: audience.description,
  path: audience.route,
});

export default function Page() {
  return <AudienceV2 audience={audience} />;
}
