# The raaydr.com tab icon is the R and the purple full stop on the signed off wave

- **Date:** 17 December 2026
- **Decided by:** Ric, 17 December 2026 at 15:52, through `claude-chat` on board row 8383
- **Related:** board row 8383, work_items 400, raaydr PR #124 (superseded), `docs/design/app-icon/` in `raaydr-platform` (LOCKED v1.0, branch `riz/design-opening`, commit `4d34f45`)
- **Status:** DECIDED
- **About:** raaydr.com now shows the R and the purple full stop on the signed off wave in its tab, replacing the gradient corner favicon from PR #124.

## The decision

Four files are replaced, byte for byte, by the ones in `docs/design/app-icon/raaydr.com/`: `app/icon.png` (512), `app/apple-icon.png` (180), `public/apple-touch-icon.png` (180) and `public/favicon.ico` (16, 32 and 48).

## Context

Ric, 15:52: *"it'd be the R with the dot, but then this background."* The wave is frame F of the signed off opening. The full stop is brand violet `#7C4DFF`. The design folder says the R keeps the spacing signed off on 13 December, and only the 16 and 32 pixel images inside the `.ico` use a larger R and full stop.

## Options rejected

- **Redraw or resize the R here.** Rejected: `locked.md` says to use the files as they are.
- **Add an SVG icon.** Rejected: a browser prefers a declared SVG to an `.ico`, and there is no SVG for this design. `app/icon.png` and `app/apple-icon.png` use Next's file convention, so nothing else declares an icon (searched `app/` for `icons`, `apple-touch` and `favicon`, none found).

## Evidence

- `file` reports `icon.png` as 512 by 512 PNG, both apple icons as 180 by 180 PNG, `favicon.ico` as an icon resource holding PNG images.
- Not checked: how the tab looks in a real browser on the live site. That is for the preview.

## What this does not decide

The app.raaydr.com tab icon (a separate pull request in `raaydr-platform`) and the mobile app icon.
