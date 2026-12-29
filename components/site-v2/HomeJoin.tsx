import WaitlistForm from "@/components/WaitlistForm";
import { DAY_ONE_LISTENER_LINE } from "@/lib/siteAudienceFigures";

/*
 * "BE A DAY ONE." (`#join`, prototype v0.21, board row 8838): the home page's sign up block, the same block
 * the audience pages end on. The dots canvas (`#dp`) is drawn and the light comes up behind it by
 * `SiteHome`'s scroll loop. Its styles are `audience/audience.css`, which the home page shares.
 *
 * THE FORM IS THE SITE'S OWN `WaitlistForm`, not the prototype's one email box (which says it is not
 * connected): bot checks, consent, attribution and the artist application stay exactly as they are. It
 * keeps the source `homepage-bottom`, which is what the old home page's closing form recorded, so signups
 * from this block continue the same series in the email tool rather than starting a new one.
 *
 * NO ROLE IS PRESET (row 9190, Ric 26 December). It used to open on Listener, so an artist who reached the home
 * page was spoken to as a listener. The visitor picks, and the form says so ("Pick the role that fits you") if they try to
 * send without.
 *
 * THE HEADING, ITS LINE AND THE FORM SIT IN ONE BOX (row 9591 item 9, then row 9786 part B, Ric 29 December: one box, never box, loose button, box), in
 * `--cta-box`, with the moving dots running round it.
 *
 * THE LIGHT STAYS HERE. Ric's 19:45 change on row 8838 took the coloured light out of the Join block on the
 * five AUDIENCE pages. He named those pages, so the home page keeps the prototype's glow behind the dots.
 * Raised on the board as a question for Riz.
 */
export default function HomeJoin() {
  return (
    <section id="join" aria-label="Subscribe">
      <div className="pin">
        <canvas id="dp" aria-hidden="true" />
        <div className="jbox">
          <h2>Be a Day One.</h2>
          <p className="pr">{DAY_ONE_LISTENER_LINE}</p>
          <div className="jf">
            <WaitlistForm variant="closing" source="homepage-bottom" theme="dark" />
          </div>
        </div>
      </div>
    </section>
  );
}
