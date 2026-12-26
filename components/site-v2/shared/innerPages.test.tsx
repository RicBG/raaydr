import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllPosts } from "@/lib/pulse";
import PageJoin from "./PageJoin";
import PostRows from "./PostRows";
import { joinRoleForPost } from "./joinRole";

/*
 * ROW 9257: every inner page has a way in, tagged with the page it came from; the Pulse list keeps every post, slug and hero image.
 */
const root = join(import.meta.dirname, "../../..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

describe("a way in on every inner page", () => {
  it("PageJoin carries the page's source tag for the form and a preset role when given", () => {
    const html = renderToStaticMarkup(<PageJoin source="site-v2-about" role="Artist" />);
    expect(html).toContain('data-join-source="site-v2-about"');
    expect(html).toContain("Claim your spot");
  });

  it("About, Help, both tools, the Pulse index and every post render PageJoin with their own source", () => {
    expect(read("components/AboutContent.tsx")).toContain('<PageJoin source="site-v2-about" />');
    expect(read("app/help/page.tsx")).toContain('source="site-v2-help"');
    expect(read("app/tools/referral-calculator/page.tsx")).toContain('source="site-v2-tools-referral-calculator"');
    expect(read("app/tools/streaming-royalty-calculator/page.tsx")).toContain('source="site-v2-tools-streaming-royalty-calculator"');
    expect(read("app/pulse/page.tsx")).toContain('source="site-v2-pulse"');
    expect(read("app/pulse/[slug]/page.tsx")).toContain("source={`site-v2-pulse-${post.slug}`}");
  });

  it("presets a role only where a post's subject is plainly one audience", () => {
    expect(joinRoleForPost("how-much-does-spotify-pay-per-stream")).toBe("Artist");
    expect(joinRoleForPost("split-sheet-template")).toBe("Songwriter or Producer");
    expect(joinRoleForPost("where-your-9-99-actually-goes")).toBeUndefined();
    expect(joinRoleForPost("a-post-that-does-not-exist")).toBeUndefined();
  });
});

describe("The Pulse list keeps every post", () => {
  const posts = getAllPosts();
  const html = renderToStaticMarkup(<PostRows posts={posts} firstIsLead />);

  it("links every post at its own slug, in the same order, and draws a hero image for each that has one", () => {
    const hrefs = [...html.matchAll(/href="(\/pulse\/[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(posts.map((p) => `/pulse/${p.slug}`));
    expect((html.match(/<img /g) ?? []).length).toBe(posts.filter((p) => p.heroImage).length);
  });
});
