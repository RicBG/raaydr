import WaitlistForm from "@/components/WaitlistForm";
import type { WaitlistRoleLabel } from "@/lib/waitlistRoles";

/*
 * THE WAY IN, ON EVERY INNER PAGE (row 9257 point 2): About, every Pulse post, both tools and Help carry the same sign-up form
 * as the audience pages, so a visitor who has read enough can join without going back to the home page. One component.
 *
 * `source` names the page the sign-up came from (for example `site-v2-pulse-<slug>`, `site-v2-about`). `WaitlistForm`
 * persists it with the signup beside the visitor's UTMs, which `AttributionCapture` has already stored, so the email tool can
 * tell which page brings sign-ups. `role` presets the pill where the page's subject makes it obvious; without one the visitor picks.
 */
export default function PageJoin({
  source,
  role,
  heading = "Come in. Be a Day One.",
  body = "Tell us who you are. We will tell you the moment your place opens.",
}: {
  source: string;
  role?: WaitlistRoleLabel;
  heading?: string;
  body?: string;
}) {
  return (
    <section className="pj container" aria-labelledby="pj-h" data-join-source={source}>
      <div className="pjt">
        <p className="ph2e">
          <em aria-hidden="true">//</em> Join RAAYDR
        </p>
        <h2 id="pj-h">{heading}</h2>
        <p>{body}</p>
      </div>
      <div className="pjf">
        <span className="pjx a" aria-hidden="true" />
        <span className="pjx b" aria-hidden="true" />
        <WaitlistForm variant="closing" defaultRole={role} source={source} theme="dark" />
      </div>
    </section>
  );
}
