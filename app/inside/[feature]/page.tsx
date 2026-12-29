import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import InsideFeature, { featureStyle } from "@/components/site-v2/inside/InsideFeature";
import "@/components/site-v2/inside/inside.css";
import { INSIDE_FEATURES, insideFeature, type InsideAudience } from "@/lib/inside";
import { pageMetadata } from "@/lib/seo";

/*
 * ONE PAGE PER FEATURE (row 9652 item 3): the feature's own component, then a little more depth, who it is for, and the next two features
 * so the page pushes you on, as the audience pages do. Everything comes from `lib/inside.ts`; the route list is `generateStaticParams`
 * and any other slug is a 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return INSIDE_FEATURES.map((f) => ({ feature: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ feature: string }> }): Promise<Metadata> {
  const { feature } = await params;
  const f = insideFeature(feature);
  if (!f) return {};
  return pageMetadata({ title: `${f.name}: Inside RAAYDR`, description: f.description, path: `/inside/${f.slug}` });
}

const AUDIENCE_LINKS: Record<InsideAudience, { label: string; href: string }> = {
  listeners: { label: "Listeners", href: "/for-listeners" },
  artists: { label: "Artists", href: "/artists" },
  producers: { label: "Producers", href: "/producers" },
  songwriters: { label: "Songwriters", href: "/songwriters" },
  tastemakers: { label: "Tastemakers", href: "/tastemakers" },
};

export default async function InsideFeaturePage({ params }: { params: Promise<{ feature: string }> }) {
  const { feature } = await params;
  const f = insideFeature(feature);
  if (!f) notFound();
  const i = INSIDE_FEATURES.findIndex((x) => x.slug === f.slug);
  const next = [1, 2].map((n) => INSIDE_FEATURES[(i + n) % INSIDE_FEATURES.length]);
  return (
    <main className="v2p dk ins-pg ins-hubpage" style={featureStyle(f)}>
      <div className="ins-w" style={{ paddingTop: "clamp(40px, 7vw, 96px)" }}>
        <p className="ins-eye">
          <Link href="/inside" className="ins-back">
            Inside RAAYDR
          </Link>{" "}
          <em aria-hidden="true">/</em> {f.name}
        </p>
        <InsideFeature slug={f.slug} variant="page" headingLevel={1} id={`ins-page-${f.slug}`} />
        <div className="ins-dp">
          {f.depth.map((d) => (
            <section key={d.h}>
              <h2>{d.h}</h2>
              <p>{d.p}</p>
            </section>
          ))}
        </div>
        <div className="ins-for">
          <span>Who it is for</span>
          {f.audiences.map((a) => (
            <Link key={a} className="ins-go" href={AUDIENCE_LINKS[a].href}>
              {AUDIENCE_LINKS[a].label}
            </Link>
          ))}
          {f.more && (
            <Link className="ins-go" href={f.more.href}>
              {f.more.label}
            </Link>
          )}
        </div>
        <nav className="ins-nx" aria-label="More of Inside RAAYDR">
          {next.map((n) => (
            <Link key={n.slug} href={`/inside/${n.slug}`} style={featureStyle(n)}>
              <small>Next inside</small>
              <b>{n.name}</b>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
