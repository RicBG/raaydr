import Link from "next/link";
import GetAppLink from "./GetAppLink";

/*
 * THE JOIN NOW BAND (`#cta`, prototype v0.21, board row 8838): "Your ears. Their money." on the drifting
 * colour mesh, with Join now (to the Day One block) and Get the app (to RAAYDR in your pocket). The mesh is
 * pure CSS; the links are scrolled to by `SiteHome`'s `data-to` handler.
 */
export default function JoinBand() {
  return (
    <section id="cta" className="solid" aria-label="Join RAAYDR">
      <div className="mesh" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="tx">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" decoding="async" className="m" src="/site-v2/img/mark.svg" alt="" />
        <h2>
          Your ears.
          <br />
          Their money.
        </h2>
        <p>Join RAAYDR and every second you listen goes to the artists you play.</p>
        <div className="bts">
          <Link className="sbtn bone" href="/#join" data-to="join">
            Join now
          </Link>
          <GetAppLink className="lk" placement="join_band">
            Get the app
          </GetAppLink>
        </div>
      </div>
    </section>
  );
}
