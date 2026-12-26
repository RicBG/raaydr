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
