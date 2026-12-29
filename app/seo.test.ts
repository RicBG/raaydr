import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import robots from "./robots";
import { AI_CRAWLERS } from "@/lib/aiCrawlers";
import sitemap from "./sitemap";
import { breadcrumbTrail, BREADCRUMB_NAMES } from "@/lib/breadcrumbs";
import { breadcrumbSchema, organizationSchema } from "@/lib/seo";
import { getAllPosts } from "@/lib/pulse";

/* Row 9786 part C: the discovery files and the entity markup. */
describe("robots.txt", () => {
  it("allows every AI search and answer crawler the brief names, and the rest of the web", () => {
    const rules = robots().rules as { userAgent: string; allow: string }[];
    for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect(AI_CRAWLERS).toContain(bot);
      expect(rules.find((r) => r.userAgent === bot)?.allow).toBe("/");
    }
    expect(rules.find((r) => r.userAgent === "*")?.allow).toBe("/");
    expect(rules.some((r) => "disallow" in r)).toBe(false);
  });
  it("points at the sitemap", () => {
    expect(robots().sitemap).toBe("https://raaydr.com/sitemap.xml");
  });
});

describe("llms.txt", () => {
  const llms = readFileSync(join(import.meta.dirname, "../public/llms.txt"), "utf8");
  it("no longer says the service is pre launch or on a waitlist, and says the app is in both stores", () => {
    // a cohort CAP ("the first 100 listeners") is a place limit from the rates file, not a count of anyone who has joined
    const withoutCaps = llms.replace(/first \d+ \w+/gi, "first N");
    expect(withoutCaps).not.toMatch(/pre-launch|waitlist phase|open waitlist/i);
    expect(llms).toContain("https://apps.apple.com/gb/app/raaydr-music-streaming/id6828982577");
    expect(llms).toContain("https://play.google.com/store/apps/details?id=com.raaydr.app");
  });
  it("lists every page the sitemap lists as a key page", () => {
    for (const path of ["/how-it-works", "/for-listeners", "/artists", "/producers", "/songwriters", "/tastemakers", "/about", "/pulse", "/help", "/contact", "/tools/streaming-royalty-calculator", "/tools/referral-calculator"]) {
      expect(llms, path).toContain(`https://raaydr.com${path} `);
    }
  });
  it("quotes no audience figure: no counts of people, artists, listeners or plays", () => {
    // a cohort CAP ("the first 100 listeners") is a place limit from the rates file, not a count of anyone who has joined
    const withoutCaps = llms.replace(/first \d+ \w+/gi, "first N");
    expect(withoutCaps).not.toMatch(/\d[\d,]*\s+(artists|listeners|users|members|streams|plays|downloads|tastemakers)\b/i);
  });
});

describe("sitemap", () => {
  it("lists every route that has a breadcrumb name, and every post", () => {
    const urls = sitemap().map((e) => e.url);
    for (const path of Object.keys(BREADCRUMB_NAMES)) expect(urls).toContain(`https://raaydr.com${path}`);
    for (const post of getAllPosts()) expect(urls).toContain(`https://raaydr.com/pulse/${post.slug}`);
  });
});

describe("breadcrumbs and the organisation", () => {
  it("builds Home, Blog, the post for a post and nothing for the home page or a campaign path", () => {
    const [first] = getAllPosts();
    const trail = breadcrumbTrail(`/pulse/${first.slug}`, { [first.slug]: first.title });
    expect(trail?.map((t) => t.name)).toEqual(["RAAYDR", "Blog", first.title]);
    expect(breadcrumbTrail("/", {})).toBeNull();
    expect(breadcrumbTrail("/ig", {})).toBeNull();
    const schema = breadcrumbSchema(trail!);
    expect(schema.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(schema.itemListElement[0].item).toBe("https://raaydr.com");
    expect(schema.itemListElement[2].item).toBe(`https://raaydr.com/pulse/${first.slug}`);
  });
  it("names the company and its profiles", () => {
    expect(organizationSchema.legalName).toBe("RAAYDR LIMITED");
    expect(organizationSchema.sameAs.join(" ")).toMatch(/instagram[\s\S]*threads[\s\S]*tiktok|tiktok[\s\S]*threads|threads/);
    expect(organizationSchema.sameAs.some((u) => u.includes("linkedin.com/company/135967092"))).toBe(true);
    expect(organizationSchema.sameAs).toContain("https://www.youtube.com/@RAAYDR");
  });
});
