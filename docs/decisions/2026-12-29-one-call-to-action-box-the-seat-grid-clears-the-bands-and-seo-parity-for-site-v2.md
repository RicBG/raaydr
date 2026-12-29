# One call to action box, a seat grid that clears the bands, and SEO parity for site v2

**Board row 9786.** Ric, 29 December 2026 11:59, on desktop screenshots of /tastemakers: "Once that's done, I think we can go live." And on search: "SEO is going to be important. I don't want to lose anything. I want to make sure our schema is in, so we're being found for LLMs."

## A. The seat grid

In "100 Day One tastemaker places" the grid of seats ran down to the marquee bands, which are laid over the seam between sections. The seam rule gives the section `--mqp` of bottom padding, which is room for the bands themselves and nothing for the content, so the last row sat 17 to 34px above the first band (measured at 390 and 1920). Taken seats also pop to 1.4 times their size.

- The grid is now sized to the screen (`max-width: clamp(300px, 100svh - 240px, 560px)`), so a short window shrinks the dots, not the section.
- `#seats` keeps `--mqp` plus 32 to 80px under the last row. Measured clear gap, last content row to the top of the first band: 49 to 114px at 390, 768, 1024, 1280, 1440 and 1920.
- The seat grid is the only grid of content next to a band. Every other audience page was measured the same way and nothing overlaps (smallest gap 17px at 390, on `#plus`). That section is left as signed off.

## B. One box

Closing blocks were a black box (heading and line), then a loose button or a second card, then a second small box. The small box was the look Ric wanted. It is now one token, `--cta-box` (`rgba(10,8,16,.92)`, the small box's own fill), and `.jbox` holds the heading, the line and then the action: the form on the home page, Listeners and Artists, the Apply button above its small line on Producers, Songwriters and Tastemakers. The form's own card and the note's own box are removed inside it. If the dots should show through more, it is one number.

## C. SEO

- **Parity.** All 29 URLs in live raaydr.com's sitemap, and every internal page link on those pages, answer on v2. `/producers-songwriters` is a permanent redirect to `/producers` (Next sends 308, which search engines treat as a 301). Old anchors and the campaign paths are covered by rows 9618 and 9625 and their tests.
- **Per page.** Title, description, canonical, Open Graph and Twitter card are identical to live on every shared page, with one deliberate change: `/pulse` is "Blog: RAAYDR" since row 9404. Heading order: the footer column headings were h4 after an h2 or h1; they are h2 now, so there is no skipped level.
- **Schema.** Organization now carries `legalName` RAAYDR LIMITED. New: `BreadcrumbList` on every page that has a place in the site (`lib/breadcrumbs.ts`, drawn by `BreadcrumbJsonLd` from the path). Row 9789 added `MobileApplication`. Blog index entries carry an image; the publisher on posts is tied to the site Organization by `@id`. Every block on 33 pages was checked against the schema.org vocabulary (`scripts/seo/jsonld-validate.py`).
- **robots.txt** names the AI search and answer crawlers and allows each the whole site. The campaign paths stay crawlable on purpose: they carry noindex and a crawler can only obey a noindex it can fetch.
- **llms.txt.** `public/llms.txt` already existed and told readers RAAYDR was pre launch with a waitlist. It now says the app is in both stores, lists every key page and both store listings, and tells readers not to quote any audience figure. Prices and splits in it stay pinned to `lib/raaydrRates.ts` by `lib/llmsTxt.test.ts`.
- **sitemap.xml** moves its single fixed date to 29 December, because every static page was rebuilt.

## Read this as a judgement call

"No public numbers in any of it, and money figures only from lib/raaydrRates.ts" was read as: no audience or traction figures anywhere in the sitemap, robots or llms.txt, and the existing price and split lines in llms.txt stay because row 9303 deliberately ties them to the rates file. If it meant no figure at all, the lines are in `public/llms.txt` and `lib/llmsTxt.test.ts`.
