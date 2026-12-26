import JsonLd from "@/components/JsonLd";
import type { FaqItem } from "@/lib/faqData";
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

/*
 * THE QUESTIONS ARE THE PAGE'S OWN (row 9194). Each page passes its set from `lib/faqData.ts`, the file the
 * live site renders, and the FAQPage JSON-LD is built from that same array, so what is on the screen and
 * what search engines read cannot drift. Nothing is typed here.
 */
function faqSchema(faq: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export default function AudienceEnd({ faq }: { faq: FaqItem[] }) {
  return (
    <section id="end" className="solid" aria-label="Questions and links">
      <JsonLd data={faqSchema(faq)} />
      <div className="fq">
        <h2>Quick questions.</h2>
        <div>
          {faq.map(({ question, answer }, i) => (
            <details key={question} open={i === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
      <FooterColumns />
    </section>
  );
}
