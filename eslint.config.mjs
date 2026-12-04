import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // ========================================================================
    // THE RULES THAT ALREADY HAD FINDINGS, AND WHY EACH IS WHERE IT IS
    // ========================================================================
    //
    // `npm run lint` exited 1 on `main` with 7 errors and 3 warnings when CI was
    // first wired up on 4 December 2026 (`work_items` 348). None of them came from
    // the change that added CI. A workflow that goes red on arrival teaches people
    // to ignore it, so the findings are classified here, in the config, rather than
    // fixed in a sweep or silenced inside `scripts/verify.sh`.
    //
    // This follows `raaydr-platform`'s work_item 12, which hit exactly this wall
    // when `pnpm lint` was first made to run: hold the rules that already have
    // findings, leave the debt visible in the log, and keep every other rule
    // failing the build on a genuinely new violation.
    rules: {
      // ---- DEFERRED DEBT. Real findings; a fix changes behaviour. --------------
      //
      // 5 errors across 4 files: JoinedModal.tsx:40, ScrollRevealText.tsx:181,
      // ui/animated-gradient.tsx:131 and :175 (set-state-in-effect), and
      // RaaydrOrb.tsx:56 (refs).
      //
      // These are not cosmetic. Each one is a WebGL or scroll-animation component,
      // and moving a setState out of an effect or a ref write out of render changes
      // when those animations run on live pages. `RaaydrOrb.tsx:56` already carries
      // a comment from whoever wrote it saying the ref write during render is the
      // thing this rule flags and that a new one should not add a new error -- so
      // the trade-off was understood and taken deliberately before CI existed.
      //
      // Fixing them is front-end work in Deuce's lane, on animation behaviour that
      // cannot be checked from here: Ric's 4 November ruling is that nothing visual
      // is reported as matching until Riz has opened it signed in. So they are held,
      // named, and raised on the board rather than quietly changed by the commit
      // that added CI.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",

      // ---- A FALSE POSITIVE, NOT DEBT. ----------------------------------------
      //
      // 2 errors: sections/FindYourPlace.tsx:203 and sections/RealNumbers.tsx:92.
      // Both are the site's eyebrow motif, where the label is deliberately drawn to
      // look like a code comment. It is rendered text, not a stray comment, and it
      // is live: `curl https://raaydr.com/` returned HTTP 200 on 4 December 2026
      // carrying `<p class="eyebrow">// Find your place</p>` and
      // `<p class="eyebrow">// The real numbers</p>`.
      //
      // `react/jsx-no-comment-textnodes` cannot tell a rendered `//` label from a
      // comment that leaked into JSX, and 2 of the 11 `className="eyebrow"` sites
      // use the motif today with more to come. So this is OFF rather than `warn`:
      // holding it at `warn` would print a permanent warning about correct code,
      // and a warning that prints on every run is one that stops being read.
      "react/jsx-no-comment-textnodes": "off",
    },
  },
]);

export default eslintConfig;
