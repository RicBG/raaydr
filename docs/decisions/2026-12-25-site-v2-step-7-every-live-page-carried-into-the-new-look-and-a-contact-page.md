# Every live page of raaydr.com is carried into the v2 look, with one shared navigation and footer, and a Contact page is added

- **Date:** 25 December 2026
- **Decided by:** Ric (the new site goes live once every page on today's raaydr.com exists one for one in the new style and he has signed it off), relayed by `claude-chat` on board row 9077. Built by `claude-deuce`.
- **Related:** board rows 9077 and 9074, PR #126 (`deuce/site-v2`)
- **Status:** DECIDED

## The decision

Every page of today's raaydr.com that was not already in the new look now is: the Pulse index and all fifteen posts, About, Help, Terms of service, Website terms, Privacy policy, Cookie policy, the streaming royalty calculator and the referral calculator. They keep their words, their structure, their hero images and credits, their metadata and their URLs. What changed is the look: the new navigation, the new footer, the home page's type, button and gutters, and the plain bone page ground. A new page, `/contact`, exists, with one address on it, `help@raaydr.com`.

There is now one navigation and one footer on the site, not two. `components/site-v2/PageChrome.tsx` draws them for every page that is not the home page or an audience page; those draw their own because their scenes drive the nav.

## Context

The branch already had the home page, the five audience pages and the tracking short paths in the new look. Everything else still wore the old look under the old header and footer, so a visitor who clicked from the new home page to Posts or About landed on a different site. Ric's condition for going live is that no such page remains.

## Options rejected

- **Wrap the inner pages in `.sv2`, the scene's own root class.** It would have given the pages the new type for free, and it also brings a fixed black backdrop and resets (`img{display:inline;max-width:none}`, `a{color:inherit}`) that would have changed the calculators, the FAQ accordion and the post body, which are old components. The chrome gets `sv2`; the page gets its own scope, `main.v2p`.
- **Make the Pulse post a two column page with a sidebar.** The brief says keep the structure. The reading column stays at about 72ch, because a long read wants a measure, and the hero image breaks out to the content width from 1100px so the page uses the screen.
- **Keep the audience coloured WebGL wave behind the legal pages and Help.** It was the old look and a second WebGL context for pages that are text. Replaced with the plain bone ground.
- **A contact form.** A form needs a route that sends mail, which is Codey's lane. A mailto link needs nothing built. Raised on the board as an option for Riz to take to Ric.
- **press@ and partners@ addresses.** Only `help@raaydr.com` has been verified (`content/help.md`). Inventing addresses on a public page is worse than having one.

## Evidence

- `npm run lint`: 0 errors, 8 warnings, the same count as the branch before this change. `npm run test`: 307 pass (303 before; the layout gate test was rewritten for the new chrome, and `components/site-v2/pageLinks.test.ts` is new). `npm run build` passes.
- Link crawl of the local production build from `/`, the sitemap and every internal link on every page found: 40 paths, 39 return 200. The one other is `/producers-songwriters`, a permanent redirect to `/producers` that was already on `main`. `/tools/referral-calculator/social` returns a PNG.
- Captured at 1440 and 390: every page above, no horizontal overflow on any. The Who it's for dropdown, the phone menu (which lists About and Contact) were opened and looked at.
- `components/site-v2/audience/audience.css` carried `body:has(.sv2a) :is(header,footer):not(.sv2a *){display:none!important}`, which hides every page `<header>` outside a scene. The page chrome carries `sv2p` and the rule now reads `.sv2a:not(.sv2p)`, so the Pulse and tool page headers are not hidden.
- Not checked: Ric's signed in or phone view, and the preview on a real phone. The agents cannot open a Vercel preview (Vercel Authentication).

## What this does not decide

- **The two legal only pages (`/terms`, `/privacy`) keep the link free header and footer of row 7729.** They have the new page ground and type but no navigation out, as ruled.
- **The old `Nav.tsx`, `Footer.tsx`, `components/sections` and the old About WebGL pieces are no longer rendered from the layout but are not deleted.** Removing them is the clean up step before merge.
- Whether Contact needs separate press or partnership addresses, and whether it should have a form, are Ric's through Riz.
- How it works and the feature pages come after go live and are not part of this step.
