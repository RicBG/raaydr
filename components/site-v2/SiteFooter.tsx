import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import { LEGAL_LINKS, REGISTRATION } from "@/lib/legalChrome";
import { platformLoginUrl, platformSubscribeUrl } from "@/lib/siteConfig";
import { socialAccounts } from "@/lib/socials";
import GetAppLink from "./GetAppLink";

/*
 * THE FOOTER OF THE NEW SITE: the five columns, the wordmark and the legal line (prototype v0.21 `#end`,
 * row 8820). One component with two homes, so the two cannot drift:
 *
 *  - `FooterColumns` sits inside `AudienceEnd` (home and the five audience pages), under the quick questions.
 *  - `SiteFooter` is the same block as a section of its own, for every other page (row 9077: the Pulse, About,
 *    Help, the legal pages and the tools were carried into the new look).
 *
 * EVERY PAGE ON THE SITE IS REACHABLE FROM HERE (row 9077). How it works (its own page, row 9404), About, Blog and the two free
 * tools are in the first column; Help and Contact are in Company; the four legal pages are the last line.
 * `data-to` marks the links that scroll to a part of the home page when you are on it; anywhere else they
 * are ordinary links to `/#part`.
 *
 * CONTACT IS help@raaydr.com AND NOTHING ELSE. It is the only address that has been checked (content/help.md);
 * press and partnership addresses are not invented here.
 */

const WHO = [
  { href: "/for-listeners", label: "I’m a listener" },
  { href: "/artists", label: "I’m an artist" },
  { href: "/producers", label: "I’m a producer" },
  { href: "/songwriters", label: "I’m a songwriter" },
  { href: "/tastemakers", label: "I’m a tastemaker" },
] as const;

/** `home` is true where the page has its own Day One block to scroll to (`#join`), false everywhere else. */
export function FooterColumns({ home = true }: { home?: boolean }) {
  return (
    <>
      <div className="cols">
        <div>
          <h2>RAAYDR</h2>
          <Link href="/how-it-works">
            How it works
          </Link>
          <Link href="/about">About</Link>
          <Link href="/#money" data-to="money">
            Calculator
          </Link>
          <Link href="/pulse">Blog</Link>
          <Link href="/tools/streaming-royalty-calculator">Royalty calculator</Link>
          <Link href="/tools/referral-calculator">Referral calculator</Link>
        </div>
        <div>
          <h2>Who it’s for</h2>
          {WHO.map((w) => (
            <Link key={w.href} href={w.href}>
              {w.label}
            </Link>
          ))}
        </div>
        <div>
          <h2>Get RAAYDR</h2>
          <a href={home ? "#join" : "/#join"} data-to="join">
            Sign up now
          </a>
          <GetAppLink placement="footer">Get the app</GetAppLink>
          <a href={platformLoginUrl}>Log in</a>
          <a href={platformSubscribeUrl}>Subscribe</a>
        </div>
        <div>
          <h2>Company</h2>
          <Link href="/help">Help</Link>
          <Link href="/contact">Contact</Link>
          <a href="mailto:help@raaydr.com">help@raaydr.com</a>
        </div>
        <div>
          <h2>Follow RAAYDR</h2>
          <p className="ask">Are you on it already?</p>
          <div className="fs">
            {socialAccounts.map(({ label, href, Icon }) => (
              <a key={label} href={href} aria-label={`RAAYDR on ${label}`} target="_blank" rel="noopener noreferrer">
                <Icon aria-hidden="true" width={20} height={20} />
              </a>
            ))}
          </div>
          {socialAccounts.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" decoding="async" className="w" src="/site-v2/img/word.svg" alt="RAAYDR" />
      <div className="legal">
        {LEGAL_LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <CookieSettingsLink />
        <span>© 2026 RAAYDR. {REGISTRATION}</span>
      </div>
    </>
  );
}

export default function SiteFooter() {
  return (
    <section id="end" className="solid" aria-label="Links">
      <FooterColumns home={false} />
    </section>
  );
}
