/*
 * OLD HOME LINKS (row 9618 item 3, Riz row 9629). The old home page had `#how-it-works`, `#manifesto` and `#numbers`; the new one has none of them,
 * so a link to one landed at the top and scrolled nowhere. Each goes to the nearest new section: how it works to `#how3`, the manifesto to `#blurb`
 * (the "Who we are" statement of why, the nearest thing the new home has to a manifesto: there is no `#why`), the numbers to `#money`.
 */
export const LEGACY_HASH: Record<string, string> = { "how-it-works": "how3", manifesto: "blurb", numbers: "money" };
