import { applyUrl } from "@/lib/siteConfig";
import type { WaitlistRoleSlug } from "@/lib/waitlistRoles";

/**
 * WHICH ROLES APPLY INSTEAD OF JOINING A LIST. Board row 6063, Ric, 15 November: Vanessa picked Tastemaker on
 * /for-listeners and joined the waitlist, so she never reached the platform's approval screen and Ric had no links to review.
 * #112 moved /tastemakers to "Apply to join" but the shared `WaitlistForm` kept the Tastemaker pill on every OTHER page, and a
 * pill that writes a list row is a way to be a tastemaker that nobody reviews. So the rule lives here, keyed on the role and not
 * on the page: pick Tastemaker on ANY form and you are sent to the application, and nothing is written to the waitlist.
 *
 * ARTISTS ARE NOT IN THIS LIST ON PURPOSE. An artist on this form already files an application (`submitArtistApplication`, straight
 * from the browser, see `siteConfig`), which is why artists produced both an application and an acknowledgement on every signup
 * measured since 7 November. The only case where an artist joins a list is a build with the platform variables unset
 * (`applicationsConfigured()` false), which production is not.
 *
 * SONGWRITER OR PRODUCER APPLIES TOO, from 13 December 2026 (board row 8086, Ric 01:12: "the form needs to live in
 * all the form places on the site"). Producers and songwriters have had an application since row 8065, so the pill
 * that wrote a waitlist row for them on every shared form is the same fault row 6063 fixed for tastemakers: a way in
 * that nobody reviews. They are sent to `/apply/producer` from any form, and the route refuses the role at the door.
 *
 * Listeners stay on the waitlist (Ric, 29 October).
 */
export function applicationUrlFor(slug: WaitlistRoleSlug): string | null {
  if (slug === "tastemaker") return applyUrl.tastemaker;
  if (slug === "songwriter_producer") return applyUrl.producer;
  return null;
}

/** The line above the Apply button when a role applies instead of joining. No money is promised in either. */
export function applyNoteFor(slug: WaitlistRoleSlug): string {
  return slug === "songwriter_producer"
    ? "Send us a few links to your work and tell us how you\u2019re credited. We read every application."
    : "Tastemakers get paid for putting people on. Apply and we\u2019ll take a look.";
}

/** The role named in the refusal the waitlist route sends back. */
export function applyRefusalFor(slug: WaitlistRoleSlug): string {
  return slug === "songwriter_producer"
    ? "Producers and songwriters apply instead of joining a list."
    : "Tastemakers apply instead of joining a list.";
}
