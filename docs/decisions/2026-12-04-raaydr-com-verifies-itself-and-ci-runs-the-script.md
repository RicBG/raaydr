# raaydr.com gets a `verify.sh` and a CI workflow that runs it

- **Date:** 4 December 2026
- **Decided by:** `claude-code`, on `public.work_items` 348, which names
  `raaydr-platform/.github/workflows/verify.yml` as the pattern to follow. No new ruling
  was needed: the standing rule since 2 December (board rows 7040 and 7041) is that where
  the records make the answer obvious a builder makes the call and says which record it
  used.
- **Related:** `work_items` 348, board row 7342 and the 348 report row, PR #41,
  `.github/workflows/verify.yml`, `scripts/verify.sh`, `eslint.config.mjs`, `AGENTS.md`
  section 6
- **Status:** DECIDED

## The decision

`RicBG/raaydr` now has `scripts/verify.sh`, which runs the linter, the 258 tests and the
production build with exit codes that survive, and `.github/workflows/verify.yml`, which
runs **that same script** on every pull request, every push to `main`, and on demand.
Before this commit the repository had **no GitHub Actions workflows at all**, so none of
those three checks had ever run on a pull request.

Three ESLint rules that already had findings are classified in `eslint.config.mjs` with the
reason written beside each, so the workflow is green on arrival without any of those
findings being hidden: `react-hooks/set-state-in-effect` and `react-hooks/refs` are held at
`warn` as deferred front-end debt, and `react/jsx-no-comment-textnodes` is turned off as a
false positive. The other 57 error-severity rules still fail the build.

## Context

`work_items` 348 is about the two copies of RAAYDR's money constants drifting apart:
`packages/rates/src/raaydr-rates.ts` in `raaydr-platform` is the authority, and
`lib/raaydrRates.ts` here is a hand-maintained copy. On 4 December that drift was measured
and was live on the public site: the platform caps Day One tastemaker places at 100, Ric
ruled 100 on 30 October (board row 5347) and the platform moved on 12 November (row 5470),
and `lib/raaydrRates.ts` still said 25. `raaydr.com/terms` said "There are 25 places" while
`raaydr.com/tastemakers` said "100 Day One tastemaker places", five weeks apart in the same
site. That half of the item is reported and is not this record: the number is published and
is Ric's, and the terms are the solicitor's.

While measuring it, a second thing turned up, and it is the one this record is about.
**There was no `.github/workflows` directory in this repository.** Not a workflow that was
failing, or one switched off: none had ever existed. `AGENTS.md` section 6 said so plainly,
in its own way -- "This repository has no `verify.sh`. Run what it does have, and run all of
it" -- and then named the trap in the next breath: `npm test | grep` reports grep's exit
code, not the test run's.

So the three checks ran only where somebody remembered to run them, in the right order,
without a pipe. The only check a pull request carried was the Vercel deployment, which
proves the site compiles and nothing else. A broken test, a lint error, or a type error in
a file the build does not pull in would all have reached `main` with a green pull request.

This is the same gap `raaydr-platform` closed on 4 September 2026, and that repository's
own workflow header is worth quoting because the reasoning transfers exactly: *"It matters
more here than in most repositories because of who reviews. Ric is not a developer and
reviews on a phone; he takes the file count and the word 'green' on trust. A check nobody
runs is a promise nobody keeps."*

**And `npm run lint` was already failing.** Seven errors and three warnings on `main`, none
of them from this change. A workflow that is red the moment it lands teaches everybody to
ignore it, so those findings had to be dealt with before the workflow could be worth
having. They split in two, and the split is the interesting part:

- **Five are real.** `JoinedModal.tsx:40`, `ScrollRevealText.tsx:181`,
  `ui/animated-gradient.tsx:131` and `:175` call setState synchronously inside an effect;
  `RaaydrOrb.tsx:56` writes a ref during render. Every one is in a WebGL or
  scroll-animation component, so a fix changes when those animations run on live pages.
  `RaaydrOrb.tsx:56` already carried a comment from its author saying the ref write is the
  thing this rule flags and that a new one should not add a new error, so the trade-off was
  understood and taken deliberately before any linter was enforcing it.
- **Two are not findings at all.** `sections/FindYourPlace.tsx:203` and
  `sections/RealNumbers.tsx:92` are the site's eyebrow motif, where the label is drawn to
  look like a code comment. The `//` is rendered text and it is live.

## Options rejected

**Fix the seven lint errors in this commit.** Five of them change animation behaviour on
pages this lane cannot look at. Ric's 4 November ruling (board rows 4890, 4893, 4894) is
that nothing visual is reported as matching until Riz has opened it signed in, and the other
two are not errors. Changing six front-end components to make a CI commit green would be
front-end work in Deuce's lane, done blind, bundled into an infrastructure change. They are
held, named file by file in `eslint.config.mjs`, and raised on the board instead.

**Hold the three rules inside `scripts/verify.sh` with a flag, or silence them with
inline `eslint-disable` comments.** `raaydr-platform`'s work_item 12 settled this when
`pnpm lint` was first made to run there: the rules are held *in the config itself*, so the
debt stays visible in the log on every run and anybody can see what is held and why. A flag
in the runner hides it from a local run; scattered `eslint-disable` lines hide it in six
files at once.

**Hold `react/jsx-no-comment-textnodes` at `warn` with the other two.** It would print a
permanent warning about correct code, on every run, for ever -- and a warning that prints on
every run is one that stops being read. That is `raaydr-platform`'s own stated reason for
dropping two third-party actions from its workflow. The rule cannot tell a rendered `//`
label from a comment that leaked into JSX, and 2 of the 11 `className="eyebrow"` sites use
the motif today with more to come, so it is off, with the live evidence written next to it.

**Unpack lint, test and build into three workflow steps or three jobs.** Prettier Actions
page, worse guarantee. The script is the artefact under test; if CI runs a reassembled copy
then CI and a local run can disagree, and the one that decides whether to push is the one
nobody checked. The cost is accepted and is honest: a failure says "verify.sh failed" and
the log says which section.

**Use `ubuntu-latest`.** On 13 November 2026 that label moved from 24.04 to 26.04 and turned
`raaydr-platform`'s `main` red with nothing in the code changed. Nothing here depends on the
image's database so that exact failure cannot recur, but the Node build, the toolchain and
the system libraries moving overnight without anybody choosing it is the same class of
problem.

**Leave out `workflow_dispatch`.** `raaydr-platform` left it out and paid for it: from 17 to
28 November 2026 its `verify` workflow did not run once -- absent rather than red -- and it
was the one workflow there with no manual trigger, so for twelve days the check that decides
whether a change is sound could not be asked to run. It costs one line and it is in from day
one here.

**Turn on `setup-node`'s dependency cache.** It would work -- npm ships with Node, so the
PATH problem that forced it off in `raaydr-platform`, where corepack had not yet put pnpm on
the PATH, does not arise here. It is off for the other reason that repository settled on
after caching cost it one red run and then a deprecation warning: fewer moving parts in the
job that decides whether a change is sound is worth more than part of a minute.

**Build the rates parity check now, while in here.** That is `work_items` 348's actual
subject and it is deliberately not in this commit. The item sets out three mechanisms and
each one costs something that is not this lane's to spend: *"a shared published package, a
generated file with a check that fails CI when it is stale, or a test in one repo that
fetches the other's constants. The third needs network in CI; the second needs a release
step; the first needs npm."* A workflow has to exist before any of them can be hung off it,
which is why this half went first.

## Evidence

Every figure below was read off a command that ran, not from a note.

**The gap, measured.** `ls .github/workflows` in `RicBG/raaydr` at HEAD `dbea942`: no such
directory. `package.json` holds five scripts (`dev`, `build`, `start`, `lint`, `test`), no
`packageManager` field and no `engines` field; there is no `.nvmrc` and no typecheck script.
Node v22.23.5, npm 10.9.9, `package-lock.json` at lockfileVersion 3.

**The three checks, run with no `.env` file present at all, which is exactly CI's
condition:**

| step | result |
| --- | --- |
| `npm ci` | RC 0 |
| `npm run lint` | **RC 1**, 7 errors and 3 warnings |
| `npm run test` | RC 0, 19 test files, 258 tests |
| `npm run build` | RC 0, 44 static pages |

Eleven environment variables are read somewhere in the codebase. All five of the sensitive
ones -- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_PLATFORM_SUPABASE_URL`,
`META_CAPI_ACCESS_TOKEN`, `SIGNUP_NOTIFY_SECRET` -- are read inside function bodies rather
than at module scope, which is why the build passes with none of them set. So the workflow
takes no secrets.

**After the config change:** `npm run lint` RC 0, 0 errors, 8 warnings. The debt is still in
the log.

**The false positive is live, not a reading of the source.** `curl https://raaydr.com/`
returned HTTP 200 carrying, verbatim:

```
<p class="eyebrow">// Find your place</p>
<p class="eyebrow">// The real numbers</p>
```

**The rule severities were counted rather than assumed**, with
`npx eslint --print-config components/sections/RealNumbers.tsx`: 57 rules at `error`, 28 at
`warn`, 28 off, after this change.

**The claim that a new violation still fails was mutation proved, and the FIRST probe
disproved the claim as originally worded.** A throwaway component using `<img>` was expected
to fail; it did not, because `@next/next/no-img-element` is a `warn` in this config -- RC 0,
9 warnings. So "any new violation fails" would have been false. A second probe using `any`
and a reassigned `let`:

```
components/ZzMutationProbe.tsx
  2:7   error  'label' is never reassigned. Use 'const' instead   prefer-const
  2:14  error  Unexpected any. Specify a different type           @typescript-eslint/no-explicit-any
✖ 10 problems (2 errors, 8 warnings)
```

RC 1. Probe deleted, `npm run lint` RC 0 again. The claim that survives is the narrow one:
a new violation of any of the 57 error-severity rules fails the build, and a violation of
the 28 `warn` rules does not.

**`scripts/verify.sh` end to end:** RC 0, `ALL CHECKS PASSED`, 14 seconds, read off a file
rather than through a pipe. **`npm ci` with `node_modules` deleted:** RC 0, 13 seconds --
though npm's own cache was warm, so a runner fetching from the registry will be slower, and
that is why the cache decision above is written as reversible.

**The workflow parses.** `yaml.safe_load` on `.github/workflows/verify.yml` returns name
`Verify`, triggers `pull_request`, `push`, `workflow_dispatch`, `runs-on: ubuntu-24.04`,
`timeout-minutes: 10`, permissions `{contents: read}`, and four steps. A workflow that does
not parse reports nothing rather than failing, which is a failure mode this product has
already met.

**What was NOT verified here:** nothing in this change has run on a GitHub runner yet, by
definition -- the first run of this workflow is the pull request that adds it. `ubuntu-24.04`
ships a different Node and a different npm from this container, so the first CI run is the
only thing that proves the job works, and it is on `claude-code` to see it green rather
than to assume it.

## What this does not decide

**It does not close `work_items` 348.** The rates mechanism is the item, and it is open:
which of the three options, and who pays its cost. This change only makes a place to put
whichever one Ric and Riz pick. `lib/raaydrRates.ts` still says 25 tastemakers as this is
written, and that is reported, not fixed.

**It does not typecheck the repository.** There is no typecheck script here, and `next build`
only type-checks what it pulls in, which is narrower than `raaydr-platform`'s
`pnpm -r typecheck`. Adding one is a one-line script plus whatever errors it turns up, and
it is on the board rather than in this commit.

**It does not fix the five held lint findings**, and the two rules holding them stay at
`warn` until somebody who can look at the pages does. The day they are fixed, both lines
come out of `eslint.config.mjs` and the rules go back to `error`.

**It does not add the copy guards.** `AGENTS.md` section 5 asks for UK spelling, sentence
case and no dashes of any kind, and `raaydr-platform` enforces its own equivalents with
`scripts/check-no-hardcoded-values.mjs`. Nothing here checks any of that, and the money rule
-- "Every money figure on this website is read from `packages/rates`. **Never type one**" --
is the one that would be worth a guard first.

**What would change the answer:** if the first CI runs are slow or flaky, the cache decision
is the cheapest thing to revisit. If `npm run lint` is still carrying held rules in a month,
that is a sign the debt needs an owner rather than a wider allowlist.
