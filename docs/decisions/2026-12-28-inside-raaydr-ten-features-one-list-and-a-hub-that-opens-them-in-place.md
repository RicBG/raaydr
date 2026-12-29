# Inside RAAYDR: ten features, one list, and a hub that opens each one in place

**Board rows 9560 (the ruling) and 9652 (the brief), 28 December 2026. Branch `deuce/inside-raaydr`, cut from `deuce/site-v2` so PR 126 can merge without it. Draft, no merge.**

## What Ric ruled, and what was built to it

On row 9560 Ric named the section **Inside RAAYDR**, approved Riz's map of ten features, and asked for a parent page of its own, `/inside`, that is "properly interactive, not a grid of cards", with the homepage mosaic as its doorway. On row 9652 he asked to see the components ("we just need to get to see those components now") and wanted the mosaic "similar to the one that's on the current site on the homepage".

Row 9560 said Dez would design the hub before Deuce built it. Row 9652 is later and asks for the build, so this is a first build for Ric to look at. **Where Dez's design differs it replaces this.** Nothing here is signed off.

## One list, one component, four places

`lib/inside.ts` holds the ten features: name, headline, two or three plain lines, a little more depth, colour, audiences and whether the feature is live in the app. `components/site-v2/inside` draws them.

- **One component per feature** (`InsideFeature`, with a drawing from `InsideVisual`). The same markup is the open feature in the hub, the head of `/inside/<slug>`, and a card in an audience page's drop. `variant` changes the scale and nothing else.
- **`/inside`** is a mosaic that opens each feature in place, in a stage beside it (above it under 1001px), with a link to the feature's own page. Five filters in the audience colours light the tiles an audience gets and dim the rest; nothing is hidden. The open feature is kept in the address (`/inside#splits`) so it can be linked to.
- **`/inside/<slug>`**, ten pages, static, any other slug is a 404.
- **Homepage**: `InsideHome`, a section after the receipt and before the Day One block, so the signed off opening and hero are untouched. It is the same hub, with a link to `/inside`.
- **Audience pages**: `InsideDrop`, mounted by **one line** in `AudienceV2` after the marquee, so Ric can move it. What each audience gets is `INSIDE_DROPS`, which is the table on row 9558.
- **Menu**: "Inside RAAYDR" after How it works, in the desktop nav, the phone menu and the footer.

The mosaic takes the live homepage's shape: a bento of image cards, one large and a few wide and tall, each in its own colour with the site grain over it. The live cards are photographs; these are drawings of the product, because the brief asked for a real product visual rather than a photograph.

## Truth first: which features are live in the app

Row 9652 item 2. Read from `raaydr-platform` main at `4a87f24` and from production on 28 December. `docs/not-built-yet.md` in the platform is dated 29 September and was not used.

| feature | in the app today | checked against |
| --- | --- | --- |
| Attention engine | listening is measured, **no payout has run** | `payout_runs` 0, `payouts` 0, `fan_cycles` exist. **Tagged** |
| Front Row | live | `FRONT_ROW_LIVE` enabled for everyone |
| Wild Card | live (hand and slider; radio is off and not mentioned) | `WILD_CARD_SLIDER_LIVE` on, `WILD_CARD_RADIO_LIVE` off |
| Signal | live for artists, **listeners cannot see the feed** | `signal_is_open_for` is every artist not blocked; `may_see_signal` is admin or artist. **Tagged** |
| Must hear and Cosign | live | `MUST_HEAR_ICON_LIVE`, `COSIGN_LIVE`, `MY_PICKS_LIVE`, `TASTEMAKER_COSIGNED_LIVE` on |
| Splits | live (credits, invite and accept) | `/credits/[splitId]` |
| People are the algorithm | live (Top 8, Fan Wall, Rooms) | `FAN_WALL_LIVE`, `ROOMS_LIVE` on |
| Day One and the tapes | live | `day_one_tapes` and `raaydr_playlist_tapes` hold rows, `/tape` |
| RAAYDR+ | **not live**, priced and ruled with no purchase surface in the web app. **Tagged** | grep of `apps/web` |
| Bring people in (the referral) | **not live to the public**: `REFERRAL_IS_LIVE` is false in the emails package and rule G6-82 holds referral links until the app is ready. **Tagged** | code and Rulebook |

A feature that is not live carries the small "Landing after launch" tag, in the same place on a tile, a stage, a page and a drop. `inside.test.tsx` pins the exact four that carry it, so flipping `live` in `lib/inside.ts` is the only edit when one lands. Not shown at all, because they are off on production: Stations, Upcoming, Messages, Activity, Song sends.

## What was left out on purpose

- **No money typed.** The two figures on any surface, the referral reward and the Day One cap, are read from `lib/raaydrRates.ts`. A test fails on a pound sign or a percentage typed into the copy.
- **No public numbers**, no names of real artists or listeners in the drawings, no streaming service names (tested).
- **Likes and shares only ever move the chart**, as everywhere else on the site.
- **Product visuals**: the Must hear note (option P) and the Cosign signature (option B) are the signed off paths copied unchanged from the platform's `RaaydrIcon.tsx`. The Front Row bands are the platform's four. Nothing else on the platform is a picture, so the rest are drawn from shapes and are decoration only (`aria-hidden`); the words carry the meaning.

## Consequences for what was already there

- Three audience page tests pin the order of the page's sections. They now include `inside` between the marquee and `join`. That is the change in those files and nothing else.
- `liveUrls.test.ts` checks every listed URL has a page file; `/inside/<slug>` is answered by the one `[feature]` route and the test now says so.
- `#nav .ls a`, `#nav .lg` and `#nav .sbtn` are `white-space: nowrap`. Adding an item to the menu made "Log in" and "How it works" wrap onto two lines at 1440. Checked at 1100, 1280 and 1440, no horizontal scroll.

## Not done, and Ric's to decide

- **Placement of each drop** on the audience pages (one line each).
- **Whether Signal and the attention engine keep the tag** once listeners can open the feed and a first payout has run: that is one flag each in `lib/inside.ts`.
- **Dez's hub design**, which row 9560 said would come first, replaces this where it differs.

## Evidence

Captures at 1440 and 390 are in `docs/decisions/assets/2026-12-28-9652/`: the hub, the hub with Splits open, a feature page, the home mosaic and the four audience drops. Hub interaction was exercised in a browser at both widths: a tile opens its feature and sets the address, a filter dims the others and moves the stage when the open feature is no longer in it, a reload on `/inside#signal` opens Signal, and Enter on a focused tile opens it. `scripts/verify.sh` passes.
