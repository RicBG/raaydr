#!/usr/bin/env bash
# The full check for raaydr.com, with exit codes that survive.
#
# ============================================================================
# WHY THIS EXISTS
# ============================================================================
#
# `AGENTS.md` section 6 said, correctly until this commit: "This repository has no
# `verify.sh`. Run what it does have, and run all of it" -- and then named the trap
# in the same breath: `npm test | grep` reports grep's exit code, not the test
# run's, and `git push ... | tail` reports tail's.
#
# That is the same fault `RicBG/raaydr-platform` wrote its own `scripts/verify.sh`
# to close, after a pipe in a `&&` chain let a failing test be committed twice.
# Naming the trap in a document relies on every reader remembering it at the
# moment they are in a hurry. This is the mechanism instead.
#
# ============================================================================
# AND NOTHING RAN ON A PULL REQUEST AT ALL
# ============================================================================
#
# Measured 4 December 2026, `work_items` 348: this repository had **no GitHub
# Actions workflows whatsoever** -- no `.github/workflows` directory. So 258 tests,
# the linter and the production build ran only where somebody remembered to run
# them. The only check on a pull request was the Vercel deployment, which proves
# the site compiles and nothing else.
#
# `.github/workflows/verify.yml` runs THIS SCRIPT rather than a reassembled copy
# of its steps, which is the platform's hard-won rule: if CI runs a copy, then CI
# and a local run can disagree, and the one that decides whether to push is the
# one nobody checked. Anything added here is in CI the same day with no workflow
# edit.
#
# ============================================================================
# WHAT IT DOES NOT CHECK, SAID OUT LOUD
# ============================================================================
#
# **There is no typecheck step, because this repository has no typecheck script.**
# `next build` type-checks as part of building, so a type error fails the build
# step below -- but only for files the build actually pulls in. That is narrower
# than the platform's `pnpm -r typecheck` and is a real gap rather than a
# deliberate omission.
#
# **It does not check the money figures against `packages/rates`.** Every money
# number on this site is supposed to be read from `packages/rates` in
# `raaydr-platform` and never typed, and on 4 December the two had drifted: the
# platform says 100 Day One tastemaker places, `lib/raaydrRates.ts` still said 25,
# five weeks after Ric ruled 100. Closing that needs a mechanism across two
# repositories, which is `work_items` 348's open half and not this script's.
set -euo pipefail

cd "$(dirname "$0")/.."

# Held at `warn` for the rules that already had findings -- see eslint.config.mjs.
# A NEW violation of any other rule fails here and in CI.
echo "== lint =="
npm run lint

echo "== tests =="
npm run test

# Type errors in anything the build pulls in surface here. See the gap noted above.
echo "== build =="
npm run build

echo "ALL CHECKS PASSED"
