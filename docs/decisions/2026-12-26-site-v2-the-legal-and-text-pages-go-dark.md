# Site v2: the legal and text pages go dark, with a right column, and not a word changes

**Date:** 26 December 2026. **Board:** row 9343 (Riz, from Ric at 22:13: "we've missed the legal pages from the current site"). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was decided

1. **Terms, Privacy, Cookies, Website terms, Contact and Help are black**, like About and The Pulse. They are added to `lib/darkPages.ts`, which the page (`main.v2p.dk`) and the navigation both follow, so the nav cannot be ink on black. Help shares the legal layout, so it moves with it.
2. **Same head as About and Pulse.** `LegalDocument` and Contact now open with the shared `PageHero`: the `//` eyebrow and the large Clash title.
3. **At 1280 and up the legal layout is three columns:** the contents list and the other legal pages on the left, the text at a 68 character measure in the middle, and a sticky card on the right with `help@raaydr.com` and the document's own version line. Below 1280 the same card sits under the contents list, so it is on screen once at every width. From 1280 the version line is drawn in the card and not again above the text, so it never shows twice on one screen.
4. **Not one word changes.** `components/LegalDocument.test.tsx` renders each page's article and compares its words, in order, with `content/legal/*.md` and `content/help.md`, and the title with the file's `# ` line. A restyle that drops, adds or reorders a word fails it.
5. **Terms and Privacy keep row 7729.** They still draw `LegalHeader` and `LegalFooter` and no site navigation, so there is no way out to prices or sign up. The wordmark is now the light one and the footer is bone type on black. The only new link on those pages is `mailto:help@raaydr.com` in the card. `lib/legalChrome.test.ts` still passes.
6. Help's sign-up block moves inside the dark `<main>` (it was a sibling `div.v2p`), so the page is one black surface.

## Why

Riz measured the four policy pages on the preview at 22:16: they used the new type but kept the old cream layout, `/terms` and `/privacy` were not inside the new styles at all, and at 1440 the right third of every legal page was empty. They read as the old site.

## What was not done

No new copy. The card's address is `help@raaydr.com`, the one address the site has checked (`content/help.md`); the Terms text says `hello@raaydr.com` in its own words and is untouched, as ruled. If Ric wants those two reconciled, that is a words change for Riz to take to him, not a styling one.
