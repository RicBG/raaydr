import type { ReactNode } from "react";
import type { InsideSlug } from "@/lib/inside";
import { CosignMark, MustHearMark } from "./marks";
import AttentionReceipt from "./AttentionReceipt";
import FrontRowCrowd from "./FrontRowCrowd";
import PocketPhones from "./PocketPhones";
import { DayOneTapes, PlusTools, ReferralCrowd, SplitsSheet, TastemakerPair } from "./SetPieces";
import WildCardHand from "./WildCardHand";

export { CosignMark, MustHearMark };

/*
 * THE PRODUCT VISUALS OF INSIDE RAAYDR (row 9652 item 1): one small drawing per feature, in the platform's own language.
 *
 * Where the platform has a signed off drawing it is used with its path data unchanged: the Must hear note, option P (15 November,
 * board rows 6084 and 6101, `MUST_HEAR_PATHS`) and the Cosign signature, option B, "Signed on the line" (board row 6082,
 * `COSIGN_PATHS`), both from raaydr-platform `apps/web/src/components/listening/RaaydrIcon.tsx`: 24 box, 1.8 stroke, round caps and
 * joins, no fill, `currentColor`. Front Row is the prototype's own crowd (`FrontRowCrowd`). Everything else is drawn here from
 * shapes, because nothing on the platform is a picture to copy: it is a screen.
 *
 * Every drawing is decoration. The words around it carry the meaning, so each one is `aria-hidden`. There are no numbers in any of
 * them except the referral reward, which is read from `lib/raaydrRates.ts`, and no names of real artists, listeners or services.
 * Colour comes from the `--c` the wrapper sets, so one drawing serves a tile, a stage, a page and a drop.
 */

const SignalPhones = ({ still }: { still: boolean }) => <PocketPhones focus="signal" still={still} />;
const FanWallPhones = ({ still }: { still: boolean }) => <PocketPhones focus="fan-wall" still={still} />;

const VISUALS: Record<InsideSlug, (p: { still: boolean }) => ReactNode> = {
  "attention-engine": AttentionReceipt,
  "front-row": FrontRowCrowd,
  "wild-card": WildCardHand,
  signal: SignalPhones,
  tastemakers: TastemakerPair,
  splits: SplitsSheet,
  community: FanWallPhones,
  "day-one": DayOneTapes,
  "raaydr-plus": PlusTools,
  "bring-people-in": ReferralCrowd,
};

export default function InsideVisual({ slug, still = false }: { slug: InsideSlug; still?: boolean }) {
  const Draw = VISUALS[slug];
  return (
    <div className={`ins-vis v-${slug}`} aria-hidden="true">
      <Draw still={still} />
    </div>
  );
}
