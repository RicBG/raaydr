import type { WaitlistRoleLabel } from "@/lib/waitlistRoles";

/*
 * Which role pill a Pulse post's sign-up block presets (row 9257 point 2: "the role picked from the post's subject where it is
 * obvious"). Only the posts whose subject is plainly one audience are listed, the same split `PulseCta` already uses for its
 * calculator link (artist money, or producer and songwriter splits). A post about neither leaves the pill for the visitor to pick.
 * A slug not listed here, including any new post, presets nothing, which is the safe answer.
 */
const ARTIST: readonly string[] = [
  "how-much-does-spotify-pay-per-stream",
  "how-many-streams-for-1000-a-month",
  "best-spotify-alternatives-independent-artists",
  "what-is-attention-based-streaming-payment",
  "spotify-1000-stream-rule",
  "streaming-royalty-calculator-uk",
  "how-much-does-apple-music-pay-per-stream-uk",
];
const PRODUCER_SONGWRITER: readonly string[] = [
  "how-producers-and-songwriters-get-paid",
  "prs-vs-ppl-uk-royalties",
  "split-sheet-template",
];

export function joinRoleForPost(slug: string): WaitlistRoleLabel | undefined {
  if (ARTIST.includes(slug)) return "Artist";
  if (PRODUCER_SONGWRITER.includes(slug)) return "Songwriter or Producer";
  return undefined;
}
