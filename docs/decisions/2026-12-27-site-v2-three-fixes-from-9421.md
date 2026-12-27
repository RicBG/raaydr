# Site v2, three fixes after Riz's check of 9421: no Spotify on How it works, the hero painted under a cover, the new producers film

- **Date:** 27 December 2026
- **Decided by:** Riz (board row 9430, on Ric's 26 December ruling, row 9305)
- **Related:** PR #126 `deuce/site-v2`, board rows 9430, 9421, 9412, 9404, 9305, 9322
- **Status:** DECIDED

## The decision

`/how-it-works` no longer names a streaming service: where the canonical claim says "from Spotify" it reads "elsewhere". The home page hero (headline,
line and buttons) is ordinary painted text from the first frame, covered by a black layer (`#cv`) that sits between the page and the opening and fades
out with the colour, over the same 1.2 seconds the words used to fade in. The producers and songwriters film is the new one Dez regenerated, with the
whole of the man in frame.

## Context

**Spotify.** Ric ruled on 26 December (row 9305) that `/tools/streaming-royalty-calculator` is the only page on the new site that may name Spotify.
`/how-it-works` printed `CANONICAL.claim` as it stands, which says "Earning that from Spotify instead takes around 237 plays". The home and artist FAQ
answers already went through `withoutRival` in `lib/faqData.ts`; the new page did not.

**The hero.** Row 9404 item 1 hid the hero words with `opacity:0` until the opening handed over, because Ric rejected row 9322's "headline painted
behind the bars". A browser does not count an element with zero opacity as painted, so Largest Contentful Paint became the end of the opening:
10.4 s here, performance 38. Riz's row 9430 asked for the words to be painted normally under the opening's opaque layer.

**The film.** Row 9412: the first producers film cut off his back and the cap brim.

## Options rejected

- **Painting the words with nothing over them.** Row 9430 assumes the opening has an opaque layer. It does not: the embedded opening is a transparent
  iframe drawing bars and colour on a transparent WebGL canvas, and its own black layer is `display:none` when embedded. Tried it: with the gate
  removed, the headline, line and both buttons show through the opening from the first second (frames at 1000, 2500 and 4000 ms). That is the 9322
  look Ric rejected.
- **`opacity` near zero, `visibility`, `color: transparent`.** Row 9430 rules out the first two, and all three are the same trick: the text is not
  genuinely painted. The cover is the honest version, because the words are real, visible, painted and merely occluded.
- **Shortening the 9 second safety timer.** Does not help: LCP was the end of the opening whatever the timer, and a shorter timer can cut a slow
  phone's opening off. The timer is untouched.
- **Rewording "from Spotify" inside `CANONICAL.claim`.** `calculator.test.ts` pins that string and it mirrors the platform's rates. `withoutRival`
  is the existing route, so it is exported and reused.
- **Removing Spotify from the Pulse posts.** See what this does not decide.

## Evidence

- Spotify: `howItWorksNoRival.test.tsx` renders the page and fails on Spotify, Apple Music, Tidal, Deezer, Amazon Music or YouTube Music, requires the
  word "elsewhere", and checks `app/how-it-works/page.tsx` and `public/llms.txt`. Rendered HTML of all 32 sitemap URLs, plus `llms.txt`,
  `sitemap.xml` and `robots.txt`, on a local production build, searched for those six names: the only hits are `/tools/streaming-royalty-calculator`,
  `/pulse`, 14 of the 15 Pulse posts, and `sitemap.xml` (which lists the Pulse slugs). The home, the five audience pages, About, Help, Contact, the
  legal pages, the referral calculator and How it works are clean.
- Hero: Lighthouse, mobile, simulated throttling, performance only, median of 5, same machine and same software GL, `/` on a local production build.

  | | performance (the five runs) | LCP | TBT |
  | --- | --- | --- | --- |
  | before (8d66c56) | 38 (37, 38, 38, 38, 40) | 10.4 s | 9.1 s |
  | after (6432aa9) | 63 (63, 63, 63, 65, 65) | 1.2 s | 8.9 s |

  Frames of the home page at 1000 and 2500 ms show no headline (black with the bars and colour); at 4000 ms, as the colour lands, the words are
  mid fade. `heroUnderOpening.test.ts` pins that the words are not hidden by opacity or visibility, that `#cv` sits at z-index 89 under the opening's 90,
  and that the 9 second timer is still there.
- Film: the four files were downloaded and their sha256 compared with row 9412 before they were copied in (all four matched). Dimensions: stacked mp4
  432x1536, webm 432x768 VP9, mp4 432x768, all 24 fps, about 5 s. `/producers` and `/songwriters` at 1440 and 390, at both ends of the head tilt: back
  and brim are inside the card. The film box was not changed. Captures in `docs/decisions/assets/2026-12-27-9430/`.
- Checks by exit code: vitest 437 of 437 (plus 3 new), `npm run lint` 0 errors and 9 warnings (the same 9 as row 9421), `npm run build` exit 0.

## What this does not decide

- **The Pulse blog still names services, by design of its content.** The index and 14 of its 15 posts are about Spotify, Apple Music and the rest, and
  their slugs are frozen live URLs (`app/liveUrls.test.ts`). Row 9430 says to remove hits outside the tool page; doing that to the blog is a rewrite
  of published SEO content and a URL change, not a fix, so it is raised to Riz and not done.
- **TBT is unchanged at about 9 s**, and the performance score is 63 and not the earlier 92. It is the opening's shader on software GL. A real GPU
  will do better; that could not be measured here.
- `components/ComparePill.tsx` ("SPOTIFY VS RAAYDR") is not rendered on any page; it is left in place.
- The cover is black like the stage behind the bars. If the stage colour ever changes, `#cv` has to change with it.
