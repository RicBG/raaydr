import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { formatDate, isRemoteImage, type PostMeta } from "@/lib/pulse";

/*
 * THE BLOG INDEX (row 9404 item 6, Ric, 27 December): one big post at the top, the newest, then the others as smaller cards
 * left to right, as on the live raaydr.com/pulse page, in the v2 look (dark, using the width). It replaces the ruled list
 * (`PostRows`, row 9257). The same component draws "More from the blog" under a post, with no big one (`hero` false).
 *
 * THE COLUMNS ARE STATED: the cards are `repeat(auto-fill, minmax(22rem, 1fr))`, so a 1440 screen gets three across, a
 * 1024 screen two, an iPad two and a phone one, with no breakpoint to list. `auto-fill` and not `auto-fit`, so a short row
 * keeps card shape. Every post keeps its slug, its link and its hero image; the images are decorative here, because the
 * title carries the meaning.
 */
function Media({ post, eager, sizes }: { post: PostMeta; eager: boolean; sizes: string }) {
  if (!post.heroImage) return null;
  return (
    <span className="pg2i" aria-hidden="true">
      <Image
        src={post.heroImage}
        alt=""
        width={2048}
        height={1152}
        loading={eager ? "eager" : "lazy"}
        unoptimized={isRemoteImage(post.heroImage)}
        sizes={sizes}
      />
    </span>
  );
}

function Meta({ post }: { post: PostMeta }) {
  return (
    <span className="pg2m">
      <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
      <i aria-hidden="true" />
      {post.readingTime}
    </span>
  );
}

const accent = (post: PostMeta) => ({ "--accent": `var(--${post.accent})` }) as CSSProperties;

export default function PostGrid({ posts, hero = false }: { posts: PostMeta[]; hero?: boolean }) {
  const first = hero ? posts[0] : undefined;
  const rest = hero ? posts.slice(1) : posts;
  return (
    <div className="pg2">
      {first && (
        <Link className="pg2h" href={`/pulse/${first.slug}`} style={accent(first)}>
          <Media post={first} eager sizes="(max-width: 860px) 100vw, 780px" />
          <span className="pg2b">
            <Meta post={first} />
            <b>{first.title}</b>
            <span>{first.description}</span>
            <em aria-hidden="true">Read</em>
          </span>
        </Link>
      )}
      {rest.length > 0 && (
        <ul className="pg2c">
          {rest.map((post) => (
            <li key={post.slug}>
              <Link href={`/pulse/${post.slug}`} style={accent(post)}>
                <Media post={post} eager={false} sizes="(max-width: 767px) 100vw, 480px" />
                <span className="pg2b">
                  <Meta post={post} />
                  <b>{post.title}</b>
                  <span>{post.description}</span>
                  <em aria-hidden="true">Read</em>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
