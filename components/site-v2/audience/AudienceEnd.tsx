import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import JsonLd from "@/components/JsonLd";
import { LEGAL_LINKS, REGISTRATION } from "@/lib/legalChrome";
import { platformLoginUrl } from "@/lib/siteConfig";
import { socialAccounts } from "@/lib/socials";
import { AUDIENCE_FAQ } from "./audienceData";

/*
 * THE END OF EVERY AUDIENCE PAGE: the quick questions and the footer (prototype v0.21 `#end`, row 8820).
 *
 * `data-to` marks the links that, on the home page, scroll to a part of the page (the home page's own
 * click handler reads it). On an audience page it does nothing, and "Sign up now" is the page's own `#join`.
 *
 * THE LINKS ARE REAL ROUTES. The prototype's footer points at hash pages that do not exist on raaydr.com
 * ("Inside RAAYDR", "Why RAAYDR", "Pricing"); those are left out for the same reason `SiteNav` leaves
 * them out (rows 8803 and 8818: not signed off, not built). Everything listed answers today.
 *
 * THE LEGAL FACTS ARE THE SITE'S OWN. The registered company line and the four legal pages come from
 * `lib/legalChrome.ts`, which is what the full footer reads, so the two cannot drift. The prototype's
 * "Member of Music Technology UK" line is NOT carried: nothing here sources it. Raised on row 8820.
 */

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: AUDIENCE_FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const WHO = [
  { href: "/for-listeners", label: "I’m a listener" },
  { href: "/artists", label: "I’m an artist" },
  { href: "/producers", label: "I’m a producer" },
  { href: "/songwriters", label: "I’m a songwriter" },
  { href: "/tastemakers", label: "I’m a tastemaker" },
] as const;

export default function AudienceEnd() {
  return (
    <section id="end" className="solid" aria-label="Questions and links">
      <JsonLd data={faqSchema} />
      <div className="fq">
        <h2>Quick questions.</h2>
        <div>
          {AUDIENCE_FAQ.map(({ q, a }, i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="cols">
        <div>
          <h4>RAAYDR</h4>
          <Link href="/#how3" data-to="how3">
            How it works
          </Link>
          <Link href="/about">About</Link>
          <Link href="/#money" data-to="money">
            Calculator
          </Link>
          <Link href="/pulse">Posts</Link>
        </div>
        <div>
          <h4>Who it’s for</h4>
          {WHO.map((w) => (
            <Link key={w.href} href={w.href}>
              {w.label}
            </Link>
          ))}
        </div>
        <div>
          <h4>Get RAAYDR</h4>
          <a href="#join" data-to="join">
            Sign up now
          </a>
          <Link href="/#appb" data-to="appb">
            Get the app
          </Link>
          <a href={platformLoginUrl}>Log in</a>
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/help">Help</Link>
          <a href="mailto:help@raaydr.com">help@raaydr.com</a>
        </div>
        <div>
          <h4>Follow RAAYDR</h4>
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
      <img className="w" src="/site-v2/img/word.svg" alt="RAAYDR" />
      <div className="legal">
        {LEGAL_LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <CookieSettingsLink />
        <span>© 2026 RAAYDR. {REGISTRATION}</span>
      </div>
    </section>
  );
}
