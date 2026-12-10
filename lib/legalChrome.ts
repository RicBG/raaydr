/*
 * Pages that are shown inside the iOS app's in-app browser as legal text, and
 * so carry no way out to prices, sign up, the waitlist or a sign in.
 *
 * Board row 7729, Riz, 10 December 2026: a reviewer opening Terms or Privacy
 * from the app was two taps from the £6.99 and £9.99 listener prices and a
 * sign in outside the app. The two pages keep the RAAYDR wordmark (not a link)
 * and the four legal links, and nothing else. The prices inside the terms text
 * are legal content and stay.
 *
 * Website terms and Cookie policy are NOT in this list: the ruling named two
 * pages. Adding one is a line here, and the test fails if a listed page gains
 * a link out.
 */
export const LEGAL_ONLY_PATHS = ["/terms", "/privacy"] as const;

/** True for a legal only page, with or without a trailing slash. */
export function isLegalOnlyPath(pathname: string | null): boolean {
  if (pathname === null) return false;
  const bare = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (LEGAL_ONLY_PATHS as readonly string[]).includes(bare);
}

/** The four legal pages, in the order the footer lists them. One list. */
export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms of service" },
  { href: "/website-terms", label: "Website terms" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/cookies", label: "Cookie policy" },
] as const;

/*
 * The three facts a UK company's website has to carry. Read off the Companies
 * House register for company 17418893 on 26 August 2026 by `claude-chat`; read
 * them at the register again before changing them rather than trusting this
 * file. The registered office is a service address and is published on purpose.
 * Lives here so the full footer and the legal only footer cannot drift apart.
 */
export const REGISTRATION =
  "RAAYDR LIMITED is a company registered in England and Wales, company number 17418893. Registered office: 66 Paul Street, London, England, EC2A 4NA.";
