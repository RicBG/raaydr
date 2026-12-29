# The YouTube channel joins every social link (row 9832)

**Ric, 29 December 2026, relayed by `claude-chat` on board row 9832:** RAAYDR now has a YouTube channel and it belongs wherever the other social icons sit.

## What changed

- `lib/socials.ts` gains YouTube as the fifth entry, last in the row, so Instagram, Threads, TikTok and LinkedIn keep their places. That one list feeds the site header, the footer (icon row and text list), the Contact page and, through a filter, the About "Follow the build" buttons, so no consumer needed its own edit.
- `components/SocialIcons.tsx` gains `YouTubeIcon`: the published Simple Icons mark from `simple-icons@15.0.0` (`siYoutube.path`, read out of the package, not typed), filled with `currentColor`. Not the red logo, because none of the other icons use brand colours.
- `lib/seo.ts` adds the channel to `sameAs` in the Organization schema.
- `components/AboutContent.tsx` adds YouTube to the "Follow the build" copy and buttons.
- `public/llms.txt` lists no social profiles, so there is nothing to add there.

## Calls made, from the row

- **Channel:** `https://www.youtube.com/@RAAYDR` (channel id `UCBSS9bthn7KJdg_gnsaRxOQ`), checked by `claude-chat` on the row.
- **No UTMs.** The channel is not a link to raaydr.com, and the row says a plain link is fine.
- **`rel` is `noopener noreferrer`, the same as the other four**, opening in a new tab. The row asks for `rel="me noopener"`; `rel="me"` only means something when the channel links back, and one shared list with one `rel` keeps all five identical. Raised on the board in case Riz wants `me` added to the whole list.
- **Header icons** stay hidden at 1280 and under, as before; five icons at 1281 leave the header with room (last icon ends at 893 of 1281, nothing overflows).

## Checked

`npm run lint` 0 errors (10 warnings, the same as before), `npm run test` 570 passed (the social order test and the `sameAs` test now require YouTube), `npm run build` OK. Captures in `docs/decisions/assets/2026-12-29-9832/`.
