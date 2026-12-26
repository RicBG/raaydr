# Site v2: three shared components replace the boxes and list rows that read as AI design (board rows 9250, 9267 point 3, 9257 point 1)

Status: done on `deuce/site-v2`, PR #126 (draft, not merged).

## Decision

The rows of identical rounded cards, the plain list rows and the "Coming soon" box on the audience pages are drawn by three shared components, each used on every page that shows it, never copied:

| component | file | what it draws | pages |
| --- | --- | --- | --- |
| `WrittenPage` | `components/site-v2/shared/WrittenPage.tsx` | a taped sheet, a stamp on each ruled line, a marker line under each title, an optional signature | `/artists` (four pledges, signed, via `PledgeCards`), `/tastemakers` (three points, unsigned, via `TastemakerPoints`) |
| `TapeRows` | `components/site-v2/shared/TapeRows.tsx` | each "what you get / what you do / what changes" item as a strip of masking tape with its explanation beside it, in a description list | all five audience pages (`/for-listeners`, `/artists`, `/producers`, `/songwriters`, `/tastemakers`), section `#fx` |
| `PlusBlock` | `components/site-v2/shared/PlusBlock.tsx` | RAAYDR+ on black with the moving dots, big title, the page's words and its preview card, and one quiet mono line for anything not built | `/artists` (`PlusPreview`), `/producers` and `/songwriters` (`CataloguePlus`) |

## Why

Ric, 13:53 on 26 December, on `/artists`: the boxes and list rows read as AI design. Riz's check of the other four pages (row 9267 point 3) said the same of the three rounded boxes on tastemakers, the "Coming soon: claim your credit" box on producers and songwriters, and the plain list rows. Row 9257 point 1 asks for each piece to be one component with props. The treatments already built for `/artists` (the signed page, the black RAAYDR+) are generalised rather than redrawn, so the pages cannot drift.

## What changed

- The `/artists` pledge CSS moved from `.sv2art #pledges` to `.wp`, so any page can use it. The home page and the live site have their own, separate pledge timeline and are untouched.
- The old tastemaker `#tp` card rules, the old `#pledges` card rules and the plain `#fx` list rules are removed. Section ids (`fx`, `tp`, `pledges`, `plus`) are kept, because the home page deep links to `#pledges` and the page script and tests read them.
- RAAYDR+ black and dots, previously `.sv2art` only, applies wherever `PlusBlock` is used. `/producers` and `/songwriters` now draw the dot canvas (`#dp2`) too, wired through the same `plusDotsRef`.
- The producer and songwriter "Coming soon" box is now one quiet mono line, as on `/artists`. Its words are unchanged.
- `/artists` `#fx` is now `TapeRows` like the other four pages. It was not named in row 9250's list; this was done for consistency (Ric's 13:53 note called the plain list rows the same look). Say if you want `/artists` back to the plain list.
- Every word is the page's own, passed in. Nothing is typed in a component. Motion: the server renders the finished page, script only arms it, reduced motion keeps it finished.

## Tests

`components/site-v2/shared/shared.test.tsx` pins: every audience page's details list is tape rows with one `<dt>` and `<dd>` per item and its exact words; `/artists` signs its four pledges and `/tastemakers` draws three on the same component unsigned; RAAYDR+ carries the dots canvas on the three pages that have it and the quiet line is not a box; the two pages without RAAYDR+ have none.

## The inner pages (row 9257)

Four more shared pieces, in the same folder, for the pages that are not audience pages:

| component | file | what it does | pages |
| --- | --- | --- | --- |
| `PageHero` | `components/site-v2/shared/PageHero.tsx` | mono `//` eyebrow, big Clash title, lead, a strip of tape | The Pulse index (About keeps its own animated h1 and uses the same eyebrow and tape classes) |
| `PageJoin` | `components/site-v2/shared/PageJoin.tsx` | the sign-up form on a taped dark panel, with the page's `source` tag and an optional preset role | About, The Pulse index, every Pulse post, both tools, Help |
| `PostRows` | `components/site-v2/shared/PostRows.tsx` | The Pulse as a ruled list with each hero image taped on and tilted, in place of a grid of identical rounded cards | The Pulse index, "More from The Pulse" under each post |
| `joinRoleForPost` | `components/site-v2/shared/joinRole.ts` | the role pill a post presets, only where its subject is plainly one audience | every Pulse post |

Every form keeps the visitor's UTMs (`AttributionCapture` stores them, `WaitlistForm` sends them) and adds its own `source`: `site-v2-about`, `site-v2-pulse`, `site-v2-pulse-<slug>`, `site-v2-help`, `site-v2-tools-referral-calculator`, `site-v2-tools-streaming-royalty-calculator`.

The words on every page are unchanged. The only text added is the sign-up block's own: "Come in. Be a Day One." and "Tell us who you are. We will tell you the moment your place opens." (the second echoes the home FAQ's "we'll tell you the moment yours opens"). About's old "Claim your spot" link to `/#join` is replaced by the form.

`/producers-songwriters` already answers with a permanent redirect to `/producers`, keeping the query string (decided on rows 8803 and 8820, left as is).

## Nothing lost at the switch (row 9257 point 3): the evidence

Method: a production build of `origin/main` (`ef14c86`, what live serves) and a production build of this branch, both served locally, and every URL in the union of the two sitemaps (32 URLs) fetched from both. For each: status, redirect target, `<title>`, meta description, canonical, every `og:` and `twitter:` meta tag, and every JSON-LD block, compared field by field.

**Redirect map.** One live URL moves: `/producers-songwriters` to `/producers`, permanent, query kept (it was already so on this branch). Every other URL in today's sitemap answers 200 at the same address. `/producers`, `/songwriters` and `/contact` are new (404 on live). `app/liveUrls.test.ts` pins this: a frozen copy of today's live sitemap, each entry resolving to a page or to the redirect, the new sitemap listing nothing without a page, and the seven social routes (`/dm /em /fb /ig /li /th /tt`) still re-exporting the home page with their tracking metadata (unchanged from main).

**Result: 24 of 32 URLs are identical in every compared field.** The other eight:
- `/contact`, `/producers`, `/songwriters`: new pages, 404 on live.
- `/producers-songwriters`: 200 on live, now the redirect above. Live's title was "Royalty Splits for Producers and Songwriters | RAAYDR" and its description "The split is built in, not begged for..."; `/producers` and `/songwriters` carry their own (the pages are different). Raised to Riz: say if `/producers` should inherit the old title and description.
- `/artists`, `/for-listeners`, `/tastemakers`: **the meta, og and twitter descriptions had been rewritten on this branch; they are restored to live's sentences** (pinned by `audienceMeta.test.ts`). Titles, canonicals and og:image were already identical.
- JSON-LD: identical except where words were deliberately changed: the `/artists` and `/for-listeners` FAQ questions (rows 9267 and 9275, no rival named), and one answer in the home page's FAQ ("What's the Day One offer?") which now reads the tastemaker cohort as 100 instead of a typed 25 (row 9267).

`sitemap.xml`: lists the three new pages and drops `/producers-songwriters` (a redirect should not be listed). `robots.txt`: identical to main. `public/llms.txt`: identical to main except the producers line now lists `/producers` and `/songwriters`. **Found, not changed: `llms.txt` says up to 15% for tastemakers and "RAAYDR keeps 30%" while `lib/raaydrRates.ts` says 10% and 35%.** It is the same on main. A published figure, so raised rather than edited.

## The referral calculator is one component (row 9257 point 1)

`/tools/referral-calculator` drew `components/sections/ReferralCalculator.tsx`, an older second copy of the slider.
It now draws `ReferralCard` (`components/site-v2/audience/ArtistExtras.tsx`), the component `/artists` draws, through
`components/site-v2/shared/ReferralBlock.tsx`, which only supplies the scope the card's CSS is written against
(`.sv2 .sv2a .sv2u`, section `#ex`) and keeps the page's `#calculator` anchor. The old component was deleted because
nothing else used it. The card's dark panel rules are written as `.sv2a main #ex`, which cannot match when the wrapper
sits inside `<main>`, so `shared/pages.css` restates them against `.rb`. Figures are unchanged and come from
`lib/referralCalculator.ts`, which reads `lib/raaydrRates.ts`. Default is 200 listeners, as on `/artists` (it was 25).
The streaming royalty calculator keeps its own calculator, because it compares against Spotify plays and the v2
earnings `Calculator` does not carry that: raised with Riz rather than swapped.
