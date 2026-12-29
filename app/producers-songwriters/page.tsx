import type { Metadata } from "next";
import AudiencePage from "@/components/AudiencePage";
import SplitCalculator from "@/components/sections/SplitCalculator";
import { faqData } from "@/lib/faqData";
import { FOUNDING_COHORTS } from "@/lib/raaydrRates";
import { pageMetadata } from "@/lib/seo";
import { applyUrl } from "@/lib/siteConfig";

export const metadata: Metadata = pageMetadata({
  title: "Royalty Splits for Producers and Songwriters | RAAYDR",
  description:
    "The split is built in, not begged for. When a record you helped make earns, your share arrives automatically.",
  path: "/producers-songwriters",
});

export default function ProducersSongwritersPage() {
  return (
    <AudiencePage
      eyebrow="For producers & songwriters"
      title="Credited, found, and paid the moment your work plays."
      lead="The split is built in, not begged for. When a record you helped make earns, your share arrives automatically, with your name on the work everywhere it travels."
      color="#3FC8D6"
      halo="producers"
      role="Songwriter or Producer"
      waitlistSource="producers-page"
      faqItems={faqData.producersSongwriters}
      calculator={<SplitCalculator />}
      applyCta={{
        label: "Apply to join",
        href: applyUrl.producer,
        note: "Send us a few links to your work and tell us how you're credited. We read every application.",
      }}
      pledgeNote="The same promises cover your work. Nothing here trains AI, and uploading costs the artist nothing, so no fee eats into the splits you're credited on."
      points={[
        {
          title: "Credit is infrastructure.",
          body: "Your credits live on the record itself. Listeners can find everything you've touched.",
        },
        {
          title: "Paid at the source.",
          body: "Your percentage is applied before money moves, not negotiated after.",
        },
        {
          title: "Found by your work.",
          body: "When a track travels, everyone on it travels too.",
        },
        {
          title: "See exactly who's playing your work.",
          body: "Which artists' tracks you're featured on are getting the most love. Which of your songs actually connects, and with who. Real numbers, not a credit buried in metadata nobody reads.",
        },
      ]}
      tintMarquee={{
        top: "Automatic payments",
        middle: "Attention pays",
        bottom: "Your money finds you",
        beforeCallout: true,
      }}
      heroCallout={{
        heading: "We tell you when you're owed something.",
        body: "Get credited on a track, and the moment it starts earning, we let you know. No chasing the artist. No waiting on a statement six months late. Your money finds you.",
      }}
      tintSections={[
        {
          heading: "RAAYDR+",
          // The claim-your-credit line moved from boldNote into the body so the
          // qualifier can sit directly under it. TintedSection renders a bold
          // body paragraph with the same class boldNote uses, so the line looks
          // exactly as it did.
          body: [
            // Row 9714, Ric "Yes to all" 29 December 2026: credits, splits and earnings are free.
            `The first ${FOUNDING_COHORTS.producersAndSongwriters} producers and songwriters get it free, forever. Everyone after pays £3.99 a month. Your credits, your splits and what you've earned are always free to see. RAAYDR+ shows you how people listen to every song you're credited on, across every artist you work with, so you know which work is really landing. Landing after launch.`,
            {
              text: "Coming soon: claim your credit. Helped make a track that's already up under someone else's upload? You'll be able to flag it, agree the split with the artist, and start earning from it.",
              bold: true,
            },
            "This role is for producers and songwriters with credits on released tracks. That is where the money comes from: your share of every track your name is on.",
          ],
          dotPulse: true,
        },
      ]}
    />
  );
}
