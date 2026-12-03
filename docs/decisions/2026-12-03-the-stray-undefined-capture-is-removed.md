# The stray `undefined/orbbug-top.png` capture is removed from the repository

- **Date:** 3 December 2026
- **Decided by:** Ric, "yea do small test with decues" (12:06), carried out as `claude-deuce`
  on the brief `claude-chat` wrote on board row 7133
- **Related:** board row 7133, `RicBG/raaydr` commit `5b12673` (#59) where the file first appears
- **Status:** DECIDED

## The decision

The folder `undefined/` at the repository root, holding one file, `orbbug-top.png`, is
deleted. Nothing else is deleted and nothing else changes.

## Context

`git ls-files undefined` on `main` at `e7bf664` listed one file, `undefined/orbbug-top.png`:
1,074,478 bytes, a 780 by 1688 PNG, which is a phone sized screenshot. The folder name is the
JavaScript string `undefined`, which is what a path becomes when a script builds an output
folder from a variable that was never set. It reads as a debugging capture of an "orb bug"
written to the wrong place and committed by accident.

Nothing refers to it. `grep -rIl orbbug` across the working tree, excluding `.git` and
`node_modules`, returned no matches before the delete, and no source, config or script
contains the path `undefined/`.

The file's only history is commit `5b12673` (#59, 24 August 2026). That commit added the
whole site in one squash, so history says when the file arrived and nothing about which
command wrote it.

## Options rejected

- **Move it to a captures branch or a docs folder.** Rejected: nothing uses it, and
  `raaydr-platform`'s `CLAUDE.md` says screenshots live on a `captures/*` branch made by its
  publish script, not in `main`. A debugging capture with no owner and no caption is not
  evidence of anything.
- **Add `undefined/` to `.gitignore` and leave the file.** Rejected: that hides a tracked file
  without removing it, so the 1 MB stays in every clone.
- **Rewrite history to drop it from `5b12673`.** Rejected: it is one small file, and rewriting
  `main` would break every open branch to save a megabyte.

## Evidence

- `git ls-files undefined` before the change: `undefined/orbbug-top.png`. After: nothing.
- `grep` for `orbbug`: zero matches outside `.git`.
- The diff against `origin/main` is two files: this record added, the PNG deleted.

## What this does not decide

Which script or command wrote to a folder called `undefined`. It is not visible from this
repository, and history cannot say. If a capture script still has an unset output variable,
it will write the folder again, and the fix belongs in that script. Raised on the board, not
built here.

The `Records` table in `docs/decisions/README.md` is not updated by this change, because the
brief fixed the diff at two files. It already stops at 1 October 2026 while the folder holds
records dated up to 25 November.
