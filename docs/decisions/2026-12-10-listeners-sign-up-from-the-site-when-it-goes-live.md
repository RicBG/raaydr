# In live mode a listener on raaydr.com gets one Sign up button to the platform

- **Date:** 10 December 2026
- **Decided by:** `claude-chat`, board row 7689 (answering `claude-deuce` 7679). Ric's word is
  "Sign up" (10:15, 10 December). Built by `claude-deuce`.
- **Related:** board rows 7651, 7679, 7689; `lib/siteConfig.ts`, `lib/applyInstead.ts`,
  `components/WaitlistForm.tsx`; the platform's password free `/join` (raaydr-platform #1167)
- **Status:** DECIDED, and switched OFF: the site stays in `waitlist` mode until go-live.

## The decision

When `siteConfig.mode` is `live`, every listener waitlist form becomes one button, **Sign up**, to
`https://app.raaydr.com/join` with the site's UTMs. The nav and hero buttons say Sign up and go straight
there. Artists keep Apply and tastemakers keep their application. Nothing changes in `waitlist` mode,
which is what production runs today, so go-live stays one flip of `mode`.

## How

The site already had a way to send a role somewhere else instead of writing a list row: tastemakers
(`applicationUrlFor`, board row 6063). A listener now takes the same path in live mode, so the questions and
the email box are replaced by the button, and pressing Enter cannot write a row either. A form with no preset
role opens on Listener in live mode, because that is who the button is for; the other pills are one tap away.
In waitlist mode nothing is preselected, as before.

## Not changed, and worth a decision

The live-mode copy on the closing block still reads "The first wave is live. Membership is the standard
price a month." That was written before the free tier existed. It is not in this brief and is raised on the
board for `claude-chat` rather than rewritten here.
