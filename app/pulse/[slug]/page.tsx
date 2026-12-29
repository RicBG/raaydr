import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  absoluteImageUrl,
  formatDate,
  getAllPosts,
  getAllSlugs,
  getPost,
  isRemoteImage,
  shareImage,
} from "@/lib/pulse";
import { SITE_URL } from "@/lib/site";
import { pulseCardUrl, shareCardAlt } from "@/lib/shareCards";
import PostBody from "@/components/pulse/PostBody";
import Faq from "@/components/pulse/Faq";
import PulseCta from "@/components/pulse/PulseCta";
import PostRail from "@/components/pulse/PostRail";
import { tocItems } from "@/components/pulse/toc";
import PostGrid from "@/components/site-v2/shared/PostGrid";
import PageJoin from "@/components/site-v2/shared/PageJoin";
import { joinRoleForPost } from "@/components/site-v2/shared/joinRole";
import JsonLd from "@/components/JsonLd";
import article from "@/components/pulse/Article.module.css";
import styles from "./post.module.css";


// Only the six known posts are generated; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `${SITE_URL}/pulse/${post.slug}`;
  const title = `${post.seoTitle || post.title} | RAAYDR`;
  /* the post's share card: its title over its hero, drawn once (rows 9848 and 9850), not the bare hero photo */
  const image = pulseCardUrl(post.slug);
  const imageAlt = shareCardAlt({ eyebrow: "The blog", headline: [post.title] });

  return {
    title,
    description: post.description,
    alternates: { canonical: `/pulse/${post.slug}` },
    openGraph: {
      title,
      description: post.description,
      url,
      siteName: "RAAYDR",
      type: "article",
      publishedTime: post.datePublished,
      modifiedTime: post.dateUpdated,
      authors: [post.author],
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.description,
      images: [{ url: image, alt: imageAlt }],
    },
  };
}

export default async function PulsePost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = `${SITE_URL}/pulse/${post.slug}`;
  const more = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const blogPosting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    dateModified: post.dateUpdated,
    author: {
      "@type": "Person",
      name: "Ric",
      worksFor: { "@type": "Organization", name: "RAAYDR" },
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "RAAYDR",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo/raaydr-wordmark-ink.svg`,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: absoluteImageUrl(shareImage(post.heroImage), SITE_URL),
    url,
  };

  const faqPage = post.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;

  return (
    <main className={`v2p dk ${styles.page}`}>
      <JsonLd data={blogPosting} />
      {faqPage && <JsonLd data={faqPage} />}

      <article className={styles.article}>
        <header className={styles.head}>
          <Link href="/pulse" className={`eyebrow ${styles.eyebrowLink}`}>
            Blog
          </Link>
          <h1 className={styles.title}>{post.title}</h1>
          <div className={styles.byline}>
            <span>{post.author}</span>
            <span className={styles.sep} aria-hidden="true" />
            <span>
              Published{" "}
              <time dateTime={post.datePublished}>
                {formatDate(post.datePublished)}
              </time>
            </span>
            <span className={styles.sep} aria-hidden="true" />
            <span>
              Updated{" "}
              <time dateTime={post.dateUpdated}>
                {formatDate(post.dateUpdated)}
              </time>
            </span>
            <span className={styles.sep} aria-hidden="true" />
            <span>{post.readingTime}</span>
          </div>
        </header>

        {/* LCP element on post pages: eager and prioritised, never lazy.
            Intrinsic dimensions (not `fill`) reserve the 16:9 box, so there
            is no layout shift and no iOS sizing bug (see Silhouette.tsx). */}
        {post.heroImage && (
          <figure className={styles.heroFigure}>
            <Image
              src={post.heroImage}
              alt={post.heroAlt}
              width={2048}
              height={1152}
              priority
              unoptimized={isRemoteImage(post.heroImage)}
              sizes="(max-width: 900px) 100vw, 760px"
              className={styles.hero}
            />
            {post.heroCredit && (
              <figcaption className={styles.heroCredit}>
                Photo by{" "}
                <a href={post.heroCreditUrl} rel="noopener">
                  {post.heroCredit}
                </a>{" "}
                on{" "}
                <a
                  href="https://unsplash.com/?utm_source=raaydr&utm_medium=referral"
                  rel="noopener"
                >
                  Unsplash
                </a>
              </figcaption>
            )}
          </figure>
        )}

        <div className={styles.read}>
          <div className={styles.body}>
            <PostBody blocks={post.blocks} />
            <Faq items={post.faq} />
            {post.note && <p className={article.note}>{post.note}</p>}
            <PulseCta slug={post.slug} />
          </div>
          <PostRail
            slug={post.slug}
            title={post.title}
            url={url}
            toc={tocItems(post.blocks)}
            role={joinRoleForPost(post.slug)}
          />
        </div>
      </article>

      <PageJoin source={`site-v2-pulse-${post.slug}`} role={joinRoleForPost(post.slug)} />

      {more.length > 0 && (
        <section className="container" aria-labelledby="more-heading">
          <h2 id="more-heading" className={styles.moreHeading}>
            More from the blog
          </h2>
          <PostGrid posts={more} />
        </section>
      )}
    </main>
  );
}
