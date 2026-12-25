import JsonLd from "@/components/JsonLd";
import { AUDIENCE_FAQ } from "./audienceData";
import { FooterColumns } from "../SiteFooter";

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
      <FooterColumns />
    </section>
  );
}
