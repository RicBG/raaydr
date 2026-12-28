import type { Metadata } from "next";
import InsideHub from "@/components/site-v2/inside/InsideHub";
import "@/components/site-v2/inside/inside.css";
import PageHero from "@/components/site-v2/shared/PageHero";
import { INSIDE_PAGE } from "@/lib/inside";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `${INSIDE_PAGE.title}: every feature, one at a time`,
  description: INSIDE_PAGE.description,
  path: "/inside",
});

/*
 * INSIDE RAAYDR, the hub (rows 9560 and 9652). The parent page of every feature. It is a mosaic that opens each feature in place, not a grid
 * of cards that all leave the page: see `InsideHub`. Black, like every inner page of the new look (`lib/darkPages.ts`).
 */
export default function InsidePage() {
  return (
    <main className="v2p dk ins-pg ins-hubpage">
      <PageHero eyebrow="Inside RAAYDR" title={INSIDE_PAGE.title} lead={INSIDE_PAGE.lead} />
      <div className="ins-w">
        <InsideHub variant="page" />
      </div>
    </main>
  );
}
