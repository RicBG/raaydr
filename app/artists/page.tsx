import type { Metadata } from "next";
import AudiencePage from "@/components/AudiencePage";
import Calculator from "@/components/sections/Calculator";
import ReferralCalculator from "@/components/sections/ReferralCalculator";
import Pledges from "@/components/sections/Pledges";
import { faqData } from "@/lib/faqData";
import { FOUNDING_COHORTS } from "@/lib/raaydrRates";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Get Paid by Real Fans: Streaming for Artists | RAAYDR",
  description:
    "On RAAYDR your income comes from your fans' subscriptions, not a global pool. Automatic splits for everyone who made the record.",
  path: "/artists",
});

export default function ArtistsPage() {
  return (
    <AudiencePage
      eyebrow="For artists"
      title="Get paid for the people who actually listen."
      lead="On RAAYDR your income comes from your fans' subscriptions, not a global pool. 55% of every subscription, after tax, publishing royalties and card fees, goes to artists, split by where each fan's attention actually goes. Automatic splits for everyone who made the record."
      color="#EBA83A"
      halo="artists"
      role="Artist"
      waitlistSource="artists-page"
      faqItems={faqData.artists}
      calculator={
        <>
          <Calculator disclaimer />
          {/* Beside "Do the maths" (work_items 401): what referrals add on top of listening. */}
          <h2 className="display-section" style={{ marginTop: "clamp(24px, 4vw, 48px)" }}>
            And what your referrals are worth.
          </h2>
          <ReferralCalculator />
        </>
      }
      /* Board row 1075. Its own source, so `waitlist_signups.source` says which of the
         two positions on this page an applicant actually used. */
      calculatorCapture={{ source: "artists-page-calc" }}
      pledges={<Pledges />}
      beat={{
        heading: "You didn't sign up to be a content creator.",
        body: [
          "Post more. Dance more. Do TikTok. Do Instagram. Everything except make music. Because making music stopped paying.",
          "RAAYDR pays for the music. Not the marketing.",
        ],
      }}
      points={[
        {
          title: "No label required.",
          body: "Upload directly. No gatekeeper to pass, no distributor taking a cut of a cut. Your masters, your publishing, all of it stays yours.",
        },
        {
          title: "Splits built in.",
          body: "Producers, songwriters and features are credited and paid automatically, the moment your work plays. Credit everyone when you upload the track. Splits are coming soon. Every month, your share and theirs move at the same time, automatically. No invoices, no chasing.",
        },
        {
          title: "Traceable, monthly.",
          body: "See exactly which fans' money reached you. Every month. Line by line.",
        },
      ]}
      heroCallout={{
        heading: "Your most loyal fans deserve more than a stream count.",
        body: "Early access to new tracks. Discounts on merch. A personal thank you when someone's actually shown up for you. You set what unlocks and at what point. It's not a loyalty scheme bolted on after the fact. It's built into how RAAYDR works.",
      }}
      tintMarquee={{
        top: "You cannot buy",
        middle: "Attention pays",
        bottom: "Streams here",
      }}
      tintSections={[
        {
          body: "Streams are not what pays. Your share comes from a fan's attention, and a fan is worth the same whether they play you once or a thousand times. There is no number of plays that turns a fake account into a profit. That is not a policy we enforce. It is arithmetic.",
        },
        {
          heading: "RAAYDR+",
          // Row 9714, Ric "Yes to all" 29 December 2026: fans by city, plays and earnings are free,
          // so RAAYDR+ no longer sells them, and messaging fans and studio drop-ins are off this
          // section. Do not put a free feature back here as the reason to pay.
          body: `The first ${FOUNDING_COHORTS.artists} artists get it free, forever. Everyone after pays £3.99 a month. Your plays, your earnings and where your fans are stay free for every artist. RAAYDR+ helps you work out what to do next: where people drop off, which moments they replay, which songs are growing, and when your own fans are most likely to be listening on release day. Landing after launch.`,
          dotPulse: true,
        },
      ]}
    />
  );
}
