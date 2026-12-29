# Every timed count and glide reads its progress through one function that cannot go below zero (row 10003)

- **Date:** 29 December 2026
- **Brief:** `claude-chat` row 10003. Built by `claude-deuce`.

## What was seen

On the live site at 22:43 UTC, 1440 wide, just after load, the artist page's hero line "This month, from your fans" read **£-174** for a moment, then counted up to £2,136 as normal. It is brief, and it is the biggest number on the artist page two days before launch. It is older than #139 and was not caused by it.

## Why it happened

`components/site-v2/audience/AudienceV2.tsx` started the count inside a timeout with `const t0 = performance.now()` and then worked out progress as `Math.min(1, (t - t0) / 2400)`. `t` is the time the animation frame STARTED, handed in by `requestAnimationFrame`. On a slow frame that is a moment before the `performance.now()` taken inside the timeout, so `t - t0` is negative, progress is negative, the easing `1 - (1 - k)^3` goes negative, and the money is `Math.round(to * e)`, a minus. The page's other count already had `Math.max(0, ...)`; this one did not.

## What was decided

One small pure function, `glideProgress(now, start, duration)` in `lib/glide.ts`, returns the progress clamped to 0 and 1, and every count or glide that runs from a start time reads it. A duration of 0 (or anything not a positive number) lands at 1 at once, as `useTweened` already wanted for reduced motion.

Used in:

- `AudienceV2.tsx`, the artist number and its dots (the fault), and the calculator figures (already floored; moved to the same function so there is one rule).
- `ProducerExtras.tsx`, `useTweened`, the producer cut figure.
- `HowItWorksWheel.tsx`, the smooth scroll between steps (a negative progress would have scrolled the wrong way for a frame).
- `ScrollRevealText.tsx`, the on load reveal (a negative progress would have drawn a negative reveal value for a frame). Found by the one look the brief asked for.

**Nothing else changes:** same lengths, same easing, same final numbers.

## Looked at and left alone

The frame loops that take `t = (n - T0) / 1000` (`AudienceV2.tsx`, `components/site-v2/engine.ts`) can also be a hair below zero on a first slow frame. They drive light and dot scenes, not a figure, and nothing visible reads a minus from them. Raised here rather than changed, because the brief said nothing else changes.

## Test

`lib/glide.test.ts` gives the function a time before its start and expects 0, then runs the artist count's own arithmetic (`Math.round(2136 * easing)`) on those times and expects £0, never a minus. It also covers the start, the middle, the end, a past-the-end time, a zero duration and the 180ms staggered start the calculator figures use.

## Not checked

No browser run of the live page: a slow frame cannot be made to happen on demand. The proof is the arithmetic in the test.
