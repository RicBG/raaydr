// FAQ content for RAAYDR site-wide accordion component.
// Keyed by page. Each page's array renders as its own FAQ section, and the
// same array generates that page's FAQPage JSON-LD, so the two never drift.
//
// Copy rules (see the site build spec): earnings are stated as a percentage
// with its denominator, never as a standalone pound figure. Pricing and the
// payout threshold may use pounds. No em dashes or en dashes anywhere.
//
// One sanctioned exception to the standalone-pound rule: the canonical per-fan
// comparison in lib/raaydrRates.ts. It carries its own denominator in the
// sentence that follows it, so it is never standalone. Interpolate CANONICAL
// rather than typing the figure or the multiple out, and always keep
// CANONICAL.denominator with it. These answers also generate FAQPage JSON-LD,
// so anything asserted here is eligible for rich results and AI citation and
// has to reproduce from the rate model.

import { DAY_ONE_TERMS } from "./dayOneTerms";
import { CANONICAL, FOUNDING_COHORTS, PRICING, SPLIT } from "./raaydrRates";

/**
 * Row 9275: the artist and listener pages never name a rival service. `CANONICAL.claim` is pinned word for word by
 * `calculator.test.ts` and mirrors the platform's rates, so it is not edited; the one place it says "from Spotify" is
 * reworded here, so the figures and their denominator still come from the one source. If the claim's wording ever
 * changes and this no longer matches, `audienceFaq.test.tsx` fails on the word.
 */
export const withoutRival = (text: string) => text.replace("from Spotify", "elsewhere");

export type FaqItem = {
  question: string;
  answer: string;
};

export type FaqPageKey =
  | "home"
  | "artists"
  | "producersSongwriters"
  | "tastemakers"
  | "listeners"
  | "about";

export const faqData: Record<FaqPageKey, FaqItem[]> = {
  home: [
    {
      question: "What is RAAYDR?",
      answer:
        "RAAYDR is a new music streaming platform built to pay artists, songwriters, producers and tastemakers based on real listener attention, not just play counts. Other services pay for streams. RAAYDR pays for attention.",
    },
    {
      question: "How is RAAYDR different from other streaming apps?",
      answer:
        `On most streaming services your money goes into a global pool and gets averaged out across everyone. On RAAYDR your subscription goes to the artists you actually listen to, in proportion to how much of your listening each one holds. ${withoutRival(CANONICAL.claim)} That is ${CANONICAL.denominator}`,
    },
    {
      question: "Is RAAYDR live yet?",
      answer: "Artists are joining now. Listening opens in waves, starting with our Day One listeners. Claim your spot and we'll tell you the moment yours opens.",
    },
    {
      question: "What's the Day One offer?",
      answer: `The first ${PRICING.dayOneCap} listeners are the Day Ones. They get RAAYDR at ${DAY_ONE_TERMS.they}, against the standard £${PRICING.standard}. The first ${FOUNDING_COHORTS.artists} artists, ${FOUNDING_COHORTS.producersAndSongwriters} producers and songwriters, and ${FOUNDING_COHORTS.tastemakers} tastemakers get RAAYDR+ free forever.`,
    },
    {
      question: "Where is RAAYDR available?",
      answer:
        "Anyone can sign up from anywhere. Music plays in the UK now, with the US and Europe next as our licences land.",
    },
    {
      question: "How do artists get paid on RAAYDR?",
      answer:
        "55% of every subscription, after tax, publishing royalties and card fees, goes to artists, split by how much of each fan's listening they hold. Payouts run monthly once an artist passes £25, straight to their bank through Stripe. You can see what your own audience would look like on the calculator.",
    },
    {
      question: "Does RAAYDR own my music?",
      answer:
        "No. You keep full ownership of your masters and rights. Uploading grants RAAYDR a limited licence to stream your music to subscribers. Take a track down and that licence ends with it.",
    },
    {
      question: "Will my music be used to train AI?",
      answer:
        "No. We will never use your music to train AI models and we will never license or share it for that purpose. And because nothing on RAAYDR plays without a subscription, there's no public catalogue sitting out there for anyone else to harvest.",
    },
    {
      question: "Does it cost anything to upload?",
      answer:
        "No. Uploading is free and stays free. RAAYDR+ is a separate optional product and has nothing to do with getting your music on the platform.",
    },
    {
      question: "Who is RAAYDR for?",
      answer:
        "Independent artists, songwriters, producers, tastemakers and the listeners who back them. Each has their own page built around how RAAYDR works specifically for them.",
    },
    {
      question: "What is a tastemaker on RAAYDR?",
      answer:
        `Someone whose recommendations genuinely move listeners to discover and stick with new artists. RAAYDR pays them from a ring-fenced share of every subscription, up to ${SPLIT.tastemakers}%, and anything nobody earns goes to the artists.`,
    },
    {
      question: "Is there a free plan?",
      answer:
        "No. Playing music requires a subscription. That is deliberate: it is what makes fake accounts pointless here, because a subscription costs more than any account could ever extract.",
    },
  ],

  artists: [
    {
      question: "How much do artists earn?",
      answer:
        "55% of every subscription, after tax, publishing royalties and card fees. Your share of that comes from how much of each fan's listening time you hold, so a fan who plays you constantly is worth more to you than one who plays you occasionally. Use the calculator to see what your own audience would look like.",
    },
    {
      question: "How is this different from other streaming apps?",
      answer:
        `Elsewhere your earnings come from a global pool, so your fans' money gets averaged out across everyone. On RAAYDR your fans' money goes to you, in proportion to how much of their listening you hold. ${withoutRival(CANONICAL.claim)} That is ${CANONICAL.denominator}`,
    },
    {
      question: 'What counts as "attention share"?',
      answer:
        "It's the proportion of a fan's total listening time each month that goes to you specifically, out of everyone they listen to. It rewards artists who hold a fan's actual attention, not just artists who get added to a playlist and skipped.",
    },
    {
      question: "When do I get paid?",
      answer:
        "Monthly, once your balance passes £25, straight to your bank through Stripe. There's no manual invoicing, it's automatic once you cross the threshold.",
    },
    {
      question: "What is RAAYDR+?",
      answer:
        "A deeper analytics and tools layer for artists, producers, songwriters and tastemakers. It is £3.99 a month, and free forever for our Day One creators. Everything you need to trust your numbers, what you earned, who it came from and when it lands, is free for every creator. RAAYDR+ is about what you do with that.",
    },
    {
      question: "Do I need a label or distributor to join?",
      answer:
        "No, RAAYDR is built for independent artists directly. There's no gatekeeping layer between you and your fans' subscriptions.",
    },
    {
      question: "What happens if a fan cancels their subscription?",
      answer:
        "Your earnings from that fan stop when their subscription does, the same way any subscription based payment works. Your income is built from your whole fanbase across the platform, not any single fan.",
    },
  ],

  producersSongwriters: [
    {
      question: "How do producers and songwriters get paid on RAAYDR?",
      answer:
        "You earn a share of the artist's attention based earnings for any track you're credited on, at a split you agree directly with the artist, commonly around 30 percent of that song's share but entirely up to what you've negotiated. As the artist earns more from real fan attention, your cut grows with it.",
    },
    {
      question:
        "How is this different from a typical production or songwriting deal?",
      answer:
        "Right now most streaming income is so diluted per stream that agreed splits barely add up to anything. Because RAAYDR pays from real fan attention rather than a global pool, the same agreed percentage translates into real, trackable monthly income.",
    },
    {
      question: "Do I set my own split percentage?",
      answer:
        "The split is whatever you and the artist agree on for that song, RAAYDR doesn't dictate it. Our calculator lets you plug in your agreed percentage to see what it means for you.",
    },
    {
      question: "How do I track my earnings?",
      answer:
        "RAAYDR+ gives producers and songwriters their own dashboard showing which tracks are earning, what attention share they're pulling, and what your split translates to each month.",
    },
    {
      question: "Is RAAYDR+ free for producers and songwriters?",
      answer:
        "Yes, the first 100 producers and songwriters to join get RAAYDR+ free forever. After that it's £3.99 a month.",
    },
    {
      question: "When do I get paid?",
      answer: "Monthly, once your balance passes £25, straight to your bank through Stripe, same as artists.",
    },
  ],

  tastemakers: [
    {
      question: "What exactly is a tastemaker on RAAYDR?",
      answer:
        "Someone whose picks and playlists genuinely introduce listeners to music they stick with. If people trust your taste enough to act on it, RAAYDR pays you for that influence.",
    },
    {
      question: "How does the tastemaker fund work?",
      answer:
        `Up to ${SPLIT.tastemakers}% of every subscription is ring fenced for tastemakers, after tax, publishing royalties and card fees. You earn from it based on how much of a listener's attention your recommendations actually drove. Anything nobody earns goes to the artists.`,
    },
    {
      question: "Do I need to be a celebrity or influencer to qualify?",
      answer:
        "No, what matters is whether the fans you're connected to on RAAYDR actually listen because of you, not how many followers you have elsewhere.",
    },
    {
      question:
        "How is this different from being paid for a playlist placement?",
      answer:
        "Playlist placement fees are usually a flat one off payment regardless of what happens after. RAAYDR pays you monthly and ongoing, tied to whether the fans you brought in keep listening.",
    },
    /*
      "IS RAAYDR+ FREE FOR TASTEMAKERS?" WAS HERE AND IS DELETED. Ric, board row 5347 item 4:
      delete anything on the tastemakers page promising RAAYDR+ or pay. There is no free RAAYDR+
      (his 6 November ruling, row 5215), and the answer also carried "the first 25 tastemakers",
      the figure item 3 of the same row replaces with 100 Day One places.

      It mattered more than the section above it for two reasons: an FAQ answer reads as a
      commitment rather than as marketing, and `pageMetadata` publishes this list as FAQPage
      structured data, so the promise was going out to search engines as a machine readable
      claim about what we will give somebody.

      NO REPLACEMENT ANSWER IS INVENTED HERE. What tastemakers get, and at what price, is Ric's
      and Riz's to say; a question left unanswered is better than one answered wrongly, and it is
      raised on the board rather than filled in.

      THE SAME PROMISE SURVIVES ELSEWHERE IN THIS FILE, outside row 5347's scope, and is raised
      rather than quietly changed: the general FAQ still says "The first 100 artists, 100
      producers and songwriters, and 25 tastemakers get RAAYDR+ free forever", "What is RAAYDR+?"
      still says "free forever for our Day One creators", and the producers and songwriters list
      still promises the first 100 get it free. Those are other pages and other audiences.
    */
    {
      question: "When do I get paid?",
      answer:
        "Monthly, once your balance passes £25, straight to your bank through Stripe, same as every other creator role.",
    },
  ],

  listeners: [
    {
      question: "Why pay for RAAYDR when I already have a streaming app?",
      answer:
        "Same idea, streaming your music, except your subscription goes directly to the artists you actually listen to, in proportion to how much you listen to them. If you want your money to matter to the artists you love, this is a more direct way to do it.",
    },
    {
      question: "What's the Day One offer?",
      answer: `The first ${PRICING.dayOneCap} listeners are the Day Ones. They get RAAYDR at ${DAY_ONE_TERMS.they}, against the standard £${PRICING.standard}.`,
    },
    {
      question:
        "Does my subscription go to every artist on the platform or just the ones I listen to?",
      answer:
        "Just the artists, songwriters, producers and tastemakers you actually listen to and engage with, split by your attention share across them.",
    },
    {
      question: "Is there a free plan?",
      answer:
        "No. Playing music requires a subscription. That is deliberate: it is what makes fake accounts pointless here, because a subscription costs more than any account could ever extract.",
    },
    {
      question: "Do listeners need RAAYDR+?",
      answer:
        "No. RAAYDR+ is a creator tool. There is nothing in it for listeners and nothing about your listening is behind it.",
    },
    {
      question: "Can I cancel any time?",
      answer:
        `Yes, it's a standard monthly subscription with no lock in. If you are a Day One, you pay ${DAY_ONE_TERMS.you}.`,
    },
  ],

  about: [
    {
      question: "Why was RAAYDR started?",
      answer:
        "Because the standard streaming model pays artists fractions of a penny no matter how much a real fan listens, and that gap between listener love and artist income felt worth fixing directly.",
    },
    {
      question: "Is RAAYDR backed by a major label or platform?",
      answer:
        "No, RAAYDR is independent, built specifically to work for independent artists and the people who support them without a major label layer in between.",
    },
  ],
};
