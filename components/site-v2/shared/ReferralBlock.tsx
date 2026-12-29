import type { CSSProperties } from "react";
import { ReferralCard } from "../audience/ArtistExtras";
import { AUDIENCES } from "../audience/audienceData";
import "../site-v2.css";
import "../audience/audience.css";

/*
 * THE REFERRAL CALCULATOR ON ITS OWN PAGE (site v2, row 9257 point 1).
 *
 * `/tools/referral-calculator` used to draw `components/sections/ReferralCalculator.tsx`, an older second copy of
 * the same slider. It now draws `ReferralCard`, the one component /artists draws, so there is one referral
 * calculator on the site and a change to it lands on both pages. The figures are the same either way: they come
 * from `lib/referralCalculator.ts`, which reads the rate from `lib/raaydrRates.ts`. Nothing is typed here.
 *
 * It carries `sv2p` (row 9591 item 13) so `body:has(.sv2a:not(.sv2p))` in `audience.css` does not hide the page's own <header>: the title and lead were
 * invisible on this page until then.
 *
 * The card's styles are written against `.sv2a.sv2u #ex .rc`, so this wraps it in that scope and gives the
 * section the id `ex`. The page's own `#calculator` anchor stays on the wrapper so links to it keep working.
 */
export default function ReferralBlock() {
  return (
    <div className="sv2 sv2a sv2u sv2p on rb" id="calculator" style={{ "--c": AUDIENCES.artists.colour } as CSSProperties}>
      <section id="ex" className="solid lt" aria-label="Referral calculator">
        <div className="g">
          <ReferralCard />
        </div>
      </section>
    </div>
  );
}
