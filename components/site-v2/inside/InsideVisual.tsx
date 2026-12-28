import type { ReactNode } from "react";
import type { InsideSlug } from "@/lib/inside";
import { REFERRAL_REWARD } from "@/lib/raaydrRates";
import { gbp } from "@/lib/siteAudienceFigures";

/*
 * THE PRODUCT VISUALS OF INSIDE RAAYDR (row 9652 item 1): one small drawing per feature, in the platform's own language.
 *
 * Where the platform has a signed off drawing it is used with its path data unchanged: the Must hear note, option P (15 November,
 * board rows 6084 and 6101, `MUST_HEAR_PATHS`) and the Cosign signature, option B, "Signed on the line" (board row 6082,
 * `COSIGN_PATHS`), both from raaydr-platform `apps/web/src/components/listening/RaaydrIcon.tsx`: 24 box, 1.8 stroke, round caps and
 * joins, no fill, `currentColor`. The Front Row bands are the four the platform uses, in its words. Everything else is drawn here from
 * shapes, because nothing on the platform is a picture to copy: it is a screen.
 *
 * Every drawing is decoration. The words around it carry the meaning, so each one is `aria-hidden`. There are no numbers in any of
 * them except the referral reward, which is read from `lib/raaydrRates.ts`, and no names of real artists, listeners or services.
 * Colour comes from the `--c` the wrapper sets, so one drawing serves a tile, a stage, a page and a drop.
 */

const FRONT_ROW_BANDS = ["Picked up", "Tuned in", "Locked in", "Front Row"] as const;

const Mark = ({ children, size = 28 }: { children: ReactNode; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** The Must hear note, option P. Path data copied unchanged from the platform. */
export const MustHearMark = ({ size }: { size?: number }) => (
  <Mark size={size}>
    <circle cx="10.5" cy="16.5" r="2.8" />
    <path d="M13.3 16.5V4" />
    <path d="M13.3 4c.8 2.2 4 2.8 4 6" />
    <path d="M5 4.5v2.4M3.8 5.7h2.4" />
    <path d="M19.5 13.5v2.4M18.3 14.7h2.4" />
  </Mark>
);

/** The Cosign signature, option B. Path data copied unchanged from the platform. */
export const CosignMark = ({ size }: { size?: number }) => (
  <Mark size={size}>
    <path d="M4 15c3-1 4-8 7-8 2.5 0 1 7 4 7 1.4 0 2.6-1.3 5-3.6" />
    <path d="M4 19.5h16" />
  </Mark>
);

function Attention() {
  const rows = [86, 58, 34, 18];
  return (
    <div className="iv iv-att">
      {rows.map((w, i) => (
        <div className="r" key={w}>
          <i style={{ opacity: 1 - i * 0.18 }} />
          <b>
            <u style={{ width: `${w}%` }} />
          </b>
        </div>
      ))}
      <p>Time you listened</p>
    </div>
  );
}

function FrontRow() {
  return (
    <div className="iv iv-fr">
      {FRONT_ROW_BANDS.map((b, i) => (
        <div className="band" key={b} style={{ ["--n" as string]: i }}>
          <span>{b}</span>
          <em />
        </div>
      ))}
    </div>
  );
}

function WildCard() {
  return (
    <div className="iv iv-wc">
      {[-1, 0, 1].map((p) => (
        <div className={`card p${p + 1}`} key={p}>
          <i />
          <b />
          <u />
          {p === 0 && <span>Wild Card</span>}
        </div>
      ))}
    </div>
  );
}

function Signal() {
  return (
    <div className="iv iv-sg">
      <div className="ph">
        <svg viewBox="0 0 60 120" aria-hidden="true">
          <rect x="1.5" y="1.5" width="57" height="117" rx="11" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M8 66h10l5-14 8 28 6-22 4 8h11" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="rail">
          <i />
          <i />
          <i />
        </div>
        <div className="cap">
          <b />
          <u />
        </div>
      </div>
      <span className="full">Full song</span>
    </div>
  );
}

function Tastemakers() {
  return (
    <div className="iv iv-tm">
      <div className="stamp a">
        <MustHearMark size={34} />
        <span>Must hear</span>
      </div>
      <div className="stamp b">
        <CosignMark size={34} />
        <span>Cosign</span>
      </div>
    </div>
  );
}

function Splits() {
  const rows: [string, number][] = [
    ["Artist", 78],
    ["Producer", 52],
    ["Songwriter", 40],
  ];
  return (
    <div className="iv iv-sp">
      {rows.map(([role, w]) => (
        <div className="r" key={role}>
          <span>{role}</span>
          <b>
            <u style={{ width: `${w}%` }} />
          </b>
        </div>
      ))}
      <p>Invitation sent</p>
    </div>
  );
}

function Community() {
  return (
    <div className="iv iv-co">
      <div className="top8" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ opacity: 1 - i * 0.06 }} />
        ))}
      </div>
      <div className="note">
        <b />
        <u />
        <u />
        <span>Fan Wall</span>
      </div>
    </div>
  );
}

function DayOne() {
  return (
    <div className="iv iv-d1">
      <div className="tape">
        <div className="lab">
          <span>Day One</span>
          <em />
        </div>
        <div className="win">
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

function Plus() {
  return (
    <div className="iv iv-pl">
      <div className="card">
        <b>RAAYDR+</b>
        <u />
        <u />
        <u />
      </div>
    </div>
  );
}

function Referral() {
  return (
    <div className="iv iv-rf">
      <div className="chip">Your link</div>
      <div className="plus">+{gbp(REFERRAL_REWARD.gbp)}</div>
      <p>a month</p>
    </div>
  );
}

const VISUALS: Record<InsideSlug, () => ReactNode> = {
  "attention-engine": Attention,
  "front-row": FrontRow,
  "wild-card": WildCard,
  signal: Signal,
  tastemakers: Tastemakers,
  splits: Splits,
  community: Community,
  "day-one": DayOne,
  "raaydr-plus": Plus,
  "bring-people-in": Referral,
};

export default function InsideVisual({ slug }: { slug: InsideSlug }) {
  const Draw = VISUALS[slug];
  return (
    <div className="ins-vis" aria-hidden="true">
      <Draw />
    </div>
  );
}
