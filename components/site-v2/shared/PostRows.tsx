import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { formatDate, isRemoteImage, type PostMeta } from "@/lib/pulse";

/*
 * THE POST LIST (row 9257, The Pulse): a ruled list instead of a grid of identical rounded cards. Each post is a row: its date and
 * reading time in mono, its title big, its description, and its hero image stuck on with tape and tilted a little. The same
 * component draws the index and "More from The Pulse" under a post. Every post keeps its hero image, its slug and its link;
 * the images are decorative here (the title carries the meaning), as they were on the cards.
 */
export default function PostRows({ posts, firstIsLead = false }: { posts: PostMeta[]; firstIsLead?: boolean }) {
  return (
    <ol className="pr2">
      {posts.map((post, i) => (
        <li
          key={post.slug}
          className={firstIsLead && i === 0 ? "lead" : undefined}
          style={{ "--accent": `var(--${post.accent})`, "--tilt": `${[-1.6, 1.1, -0.8, 1.5][i % 4]}deg` } as CSSProperties}
        >
          <Link href={`/pulse/${post.slug}`}>
            <span className="pr2m">
              <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
              <i aria-hidden="true" />
              {post.readingTime}
            </span>
            <span className="pr2b">
              <b>{post.title}</b>
              <span>{post.description}</span>
              <em aria-hidden="true">Read</em>
            </span>
            {post.heroImage && (
              <span className="pr2i" aria-hidden="true">
                <Image
                  src={post.heroImage}
                  alt=""
                  width={2048}
                  height={1152}
                  loading={firstIsLead && i === 0 ? "eager" : "lazy"}
                  unoptimized={isRemoteImage(post.heroImage)}
                  sizes="(max-width: 767px) 100vw, 520px"
                />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
