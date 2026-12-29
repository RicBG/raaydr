/* eslint-disable @next/next/no-img-element -- site images inside a size container, decoration only */

import type { CSSProperties } from "react";
import { REFERRAL_REWARD } from "@/lib/raaydrRates";
import { gbp } from "@/lib/siteAudienceFigures";
import { CosignMark, MustHearMark } from "./marks";

/*
 * THE FIVE SET PIECES THAT HAVE NO SIGNED OFF DRAWING OF THEIR OWN (row 9683 item 6).
 *
 * Nothing here is a new card style. Each one is built from pieces the site and the prototype already carry: the cover cards of the
 * prototype's tastemaker stack and its round Must hear stamp, the prototype's split rows and "Paid this month" tag, the two real
 * Day One cassettes, the till paper of the attention receipt, and the signed off silhouettes of Front Row. Every one is CSS only:
 * no script, no canvas, nothing to release on unmount. The loops are keyframes, and `still` (a tile) and reduced motion set the
 * `is-still` class, which holds the finished frame. Colour and words come from `inside.css`, in container units, so a tile, a stage
 * and a page are the same drawing.
 */

type P = { still: boolean };
const cls = (base: string, still: boolean) => (still ? `${base} is-still` : base);

/** MUST HEAR AND COSIGN: the prototype's cover stack takes the round Must hear stamp, then an artist is signed for on the line. */
export function TastemakerPair({ still }: P) {
  const covers: [string, string, string][] = [
    ["cv_redflags", "Pretty Red Flags", "barDe"],
    ["cv_shetoobad", "She too bad", "Streetbwoy"],
    ["cv_unavailable", "Unavailable", "August Twelfth"],
  ];
  return (
    <div className={cls("iv iv-tm", still)}>
      <div className="scene a">
        <div className="stack">
          {covers.map(([c, t, a], i) => (
            <div className="sc" key={c} style={{ "--i": i } as CSSProperties}>
              <img src={`/site-v2/img/${c}.webp`} alt="" />
              <div>
                <b>{t}</b>
                <span>{a}</span>
              </div>
            </div>
          ))}
          <div className="stamp">
            <MustHearMark size={64} />
            <b>Must hear</b>
          </div>
        </div>
      </div>
      <div className="scene b">
        <div className="sheet">
          <i className="sil" style={{ "--m": "url(/site-v2/img/s08.webp)" } as CSSProperties} />
          <div className="sig">
            <CosignMark size={96} />
          </div>
          <b>Cosign</b>
        </div>
      </div>
    </div>
  );
}

/** SPLITS: the prototype's song card with its three rows filling and the "Paid this month" tag landing last. */
export function SplitsSheet({ still }: P) {
  const rows: [string, number][] = [
    ["Artist", 0],
    ["Producer", 1],
    ["Songwriter", 2],
  ];
  return (
    <div className={cls("iv iv-sp", still)}>
      <div className="song">
        <div className="top">
          <img src="/site-v2/img/cv_timespace.webp" alt="" />
          <div>
            <b>Time &amp; Space</b>
            <span>Flixton</span>
          </div>
        </div>
        {rows.map(([role, i]) => (
          <div className="row" key={role} style={{ "--i": i } as CSSProperties}>
            <span>{role}</span>
            <em>
              <u />
            </em>
          </div>
        ))}
        <div className="paid">Paid this month</div>
      </div>
    </div>
  );
}

/** DAY ONE: the two real cassettes, the Day One tape in front, rocking on the table. */
export function DayOneTapes({ still }: P) {
  return (
    <div className={cls("iv iv-d1", still)}>
      <img className="t2" src="/site-v2/img/tape_friday.webp" alt="" />
      <img className="t1" src="/site-v2/img/tape_dayone.webp" alt="" />
    </div>
  );
}

/** RAAYDR+: seeing is free (the plays by city, drawn as the receipt's own bars), acting is RAAYDR+ (which song to push next). Messaging fans is not on sale (row 9715). */
export function PlusTools({ still }: P) {
  const cities: [string, number][] = [
    ["London", 92],
    ["Manchester", 68],
    ["Glasgow", 44],
    ["Leeds", 30],
  ];
  return (
    <div className={cls("iv iv-pl", still)}>
      <div className="paper">
        <div className="ph">
          <span>Plays by city</span>
          <em>Free</em>
        </div>
        {cities.map(([c, w], i) => (
          <div className="r" key={c} style={{ "--i": i, "--w": `${w}%` } as CSSProperties}>
            <span>{c}</span>
            <em>
              <u />
            </em>
          </div>
        ))}
        <div className="btn">
          <span>Which song to push next</span>
          <b>RAAYDR+</b>
        </div>
      </div>
    </div>
  );
}

/** BRING PEOPLE IN: your link, and the Front Row's own silhouettes joining one at a time, each with the reward on it. */
export function ReferralCrowd({ still }: P) {
  const sil = ["13", "02", "06", "08"] as const;
  return (
    <div className={cls("iv iv-rf", still)}>
      <div className="chip">Your link</div>
      <div className="line">
        {sil.map((s, i) => (
          <div className="who" key={s} style={{ "--i": i } as CSSProperties}>
            <i style={{ "--m": `url(/site-v2/img/s${s}.webp)` } as CSSProperties} />
            <b>+{gbp(REFERRAL_REWARD.gbp)}</b>
          </div>
        ))}
      </div>
      <p>a month, for each</p>
    </div>
  );
}
