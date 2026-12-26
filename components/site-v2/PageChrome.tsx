import SiteFooter from "./SiteFooter";
import PageNavShell from "./PageNavShell";
import SiteNav from "./SiteNav";
import "./site-v2.css";
import "./audience/audience.css";
import "./page-v2.css";
import "./shared/pages.css";

/*
 * THE NAVIGATION AND FOOTER OF EVERY PAGE THAT IS NOT THE HOME PAGE OR AN AUDIENCE PAGE (site v2, row 9077).
 *
 * The home page and the five audience pages draw their own, because their scenes drive the nav (it fades in
 * after the opening, goes light over the pale sections). Everything else (the Pulse, About, Help, Contact, the
 * legal pages and the tools) gets these two, from the root layout. They are the same `SiteNav` and the same
 * footer columns, so there is one navigation on the site, not two.
 *
 * `sv2` is what the nav's stylesheet hangs on. `on bar lite` is the nav in its resting state for a page with
 * a pale ground: visible, with its blurred bar, in ink; on the dark pages (`lib/darkPages.ts`, row 9331) it is `on bar`, in light type. `sv2p` marks these wrappers as page chrome, which does
 * two things in `page-v2.css`: it removes the scene's black backdrop (a fixed black layer would have turned the
 * whole page black), and it keeps `body:has(.sv2a)` in `audience.css` from hiding the page's own `<header>`
 * elements, which that rule exists to do to the OLD header on the scene pages.
 *
 * The footer wrapper carries `sv2a` as well, because the footer's rules in `audience.css` are written
 * against `.sv2a #end`.
 */
export function PageHeader() {
  return (
    <PageNavShell>
      <SiteNav home={false} />
    </PageNavShell>
  );
}

export function PageFooter() {
  return (
    <div className="sv2 sv2a sv2p">
      <SiteFooter />
    </div>
  );
}
