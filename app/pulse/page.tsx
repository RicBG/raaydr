import type { Metadata } from "next";
import { getAllPosts } from "@/lib/pulse";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import PostRows from "@/components/site-v2/shared/PostRows";
import PageHero from "@/components/site-v2/shared/PageHero";
import PageJoin from "@/components/site-v2/shared/PageJoin";
import JsonLd from "@/components/JsonLd";

const INDEX_DESCRIPTION =
  "The RAAYDR blog. Numbers, models and honest answers about the music economy, streaming royalties and attention-based payment.";

export const metadata: Metadata = pageMetadata({
  title: "The Pulse · The RAAYDR Blog",
  description: INDEX_DESCRIPTION,
  path: "/pulse",
});

export default function PulseIndex() {
  const posts = getAllPosts();

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "The Pulse",
    description: INDEX_DESCRIPTION,
    url: `${SITE_URL}/pulse`,
    publisher: {
      "@type": "Organization",
      name: "RAAYDR",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo/raaydr-wordmark-ink.svg`,
      },
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      url: `${SITE_URL}/pulse/${post.slug}`,
      datePublished: post.datePublished,
      dateModified: post.dateUpdated,
      author: { "@type": "Person", name: "Ric" },
    })),
  };

  return (
    <main className="v2p dk">
      <JsonLd data={blogSchema} />

      <PageHero
        eyebrow="The RAAYDR Blog"
        title="The Pulse"
        lead="Numbers, models and honest answers about the music economy."
      />

      <PostRows posts={posts} firstIsLead />

      <PageJoin source="site-v2-pulse" />
    </main>
  );
}
