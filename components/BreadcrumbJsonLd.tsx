"use client";

import { usePathname } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { breadcrumbTrail } from "@/lib/breadcrumbs";
import { breadcrumbSchema } from "@/lib/seo";

/*
 * The BreadcrumbList for whichever page is showing (row 9786 part C). The path is the only input, so it is drawn in the server HTML of every
 * prerendered page; the table of names is `lib/breadcrumbs.ts`. `postTitles` is the layout's slug to title map for the Blog.
 */
export default function BreadcrumbJsonLd({ postTitles }: { postTitles: Record<string, string> }) {
  const trail = breadcrumbTrail(usePathname() ?? "/", postTitles);
  return trail ? <JsonLd data={breadcrumbSchema(trail)} /> : null;
}
