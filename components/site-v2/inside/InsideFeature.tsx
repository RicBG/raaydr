import Link from "next/link";
import type { CSSProperties } from "react";
import { LANDING_AFTER_LAUNCH, insideFeature, type InsideFeature as Feature, type InsideSlug } from "@/lib/inside";
import InsideVisual from "./InsideVisual";

/*
 * ONE FEATURE, ONE COMPONENT (row 9652 item 1). The same markup is the stage in the hub, the head of a feature's own page and a card in
 * an audience page's drop; `variant` only changes the scale. Everything it says comes from `lib/inside.ts`.
 *
 * Each one is: a short headline, two or three plain lines, a real product visual, and a link to its own page. A feature that is not
 * live in the app carries the "Landing after launch" tag, in the same place on every surface, so it can never be missing from one.
 *
 * It is a server component with no state, so a drop on an audience page adds no script. The hub (`InsideHub`) wraps it.
 */

export type InsideVariant = "stage" | "page" | "drop";

export const featureStyle = (f: Feature): CSSProperties => ({ ["--c" as string]: f.colour });

export function LaunchTag({ className = "" }: { className?: string }) {
  return <span className={`ins-tag ${className}`.trim()}>{LANDING_AFTER_LAUNCH}</span>;
}

export default function InsideFeature({
  slug,
  variant = "stage",
  headingLevel,
  id,
}: {
  slug: InsideSlug;
  variant?: InsideVariant;
  /** the heading level of the headline: 1 on a feature's own page, 2 or 3 elsewhere */
  headingLevel?: 1 | 2 | 3;
  /** the id of the article, for `aria-labelledby` and the hub's in-place panel */
  id?: string;
}) {
  const f = insideFeature(slug);
  if (!f) throw new Error(`InsideFeature: no feature called ${slug}`);
  const level = headingLevel ?? (variant === "page" ? 1 : 3);
  const H = `h${level}` as "h1" | "h2" | "h3";
  const hid = `${id ?? `ins-${f.slug}`}-h`;
  return (
    <article className={`ins-f ins-${variant}`} style={featureStyle(f)} aria-labelledby={hid} id={id}>
      <InsideVisual slug={f.slug} />
      <div className="ins-t">
        <p className="ins-e">
          <em aria-hidden="true">//</em> {f.name}
          {!f.live && <LaunchTag />}
        </p>
        <H id={hid} className="ins-h">
          {f.headline}
        </H>
        <ul className="ins-l">
          {f.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        {variant !== "page" && (
          <Link className="ins-go" href={`/inside/${f.slug}`}>
            See {f.name}
            <span aria-hidden="true"> →</span>
          </Link>
        )}
      </div>
    </article>
  );
}
