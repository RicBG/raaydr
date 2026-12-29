import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import LenisProvider from "@/components/LenisProvider";
import PageArrival from "@/components/PageArrival";
import RouteTransition from "@/components/RouteTransition";
import { PageFooter, PageHeader } from "@/components/site-v2/PageChrome";
import AudienceGate from "@/components/AudienceGate";
import ChromeGate from "@/components/ChromeGate";
import { LegalFooter, LegalHeader } from "@/components/LegalChrome";
import WaitlistCtaTracker from "@/components/WaitlistCtaTracker";
import JsonLd from "@/components/JsonLd";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { getAllPosts } from "@/lib/pulse";
import JoinedModal from "@/components/JoinedModal";
import AttributionCapture from "@/components/AttributionCapture";
import FirstTouchLinks from "@/components/FirstTouchLinks";
import ConsentBanner from "@/components/ConsentBanner";
import NavSafetyNet from "@/components/NavSafetyNet";
import { JOINED_PREPAINT_SCRIPT } from "@/lib/joined";
import { MOTION_PREPAINT_SCRIPT } from "@/lib/boot";
import { CONSENT_PREPAINT_SCRIPT, META_PIXEL_SCRIPT } from "@/lib/consent";
import { mobileApplicationSchema } from "@/lib/appLinks";
import { organizationSchema, pageMetadata, websiteSchema } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// metadataBase belongs here and nowhere else: every page's canonical and
// og:url is a relative path resolved against it.
// Search Console and Bing Webmaster Tools ownership. Each tool hands over a
// short token; set it as an environment variable in Vercel and redeploy, and
// the tag appears. Nothing is emitted while the variable is unset, so this
// ships safely before anyone has the token. Row 3263, technical win 7.
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
  ...pageMetadata({
    title: "RAAYDR: Music Streaming That Pays the Artists You Play",
    path: "/",
  }),
};

export const viewport: Viewport = {
  themeColor: "#F5F2EC",
};

// Only the two fonts painting above the fold; Space Mono arrives with the
// stylesheet and swaps in on small below-the-display text.
const preloadFonts = [
  "/fonts/ClashDisplay-Semibold.woff2",
  "/fonts/GeneralSans-Regular.woff2",
];

const postTitles: Record<string, string> = Object.fromEntries(getAllPosts().map((p) => [p.slug, p.title]));

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <head>
        {preloadFonts.map((href) => (
          <link
            key={href}
            rel="preload"
            href={href}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}
        {/* Runs before first paint. Stamps the document when a role page is
            opened with the post-signup flag so the cover in globals.css is on
            screen from the first frame, and the confirmation modal never
            arrives after a flash of the page underneath it. Deliberately a raw
            inline script, not next/script: every loading strategy runs after
            paint, which is exactly the flash this prevents. */}
        <script dangerouslySetInnerHTML={{ __html: JOINED_PREPAINT_SCRIPT }} />
        {/* Consent Mode v2 defaults. MUST stay above the Google tag below and
            must stay a raw inline script in <head>: Consent Mode only binds if
            the default command reaches the dataLayer before gtag.js
            initialises. Set it any later and the tag has already written its
            cookies, which is precisely what the banner exists to prevent. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_PREPAINT_SCRIPT }} />
        {/* `data-motion` on <html> before first paint, so CSS can reserve the height the scroll sequences will take.
            Raw inline script for the same reason as the three above. There is no curtain any more (row 9331);
            see lib/boot.ts. */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_PREPAINT_SCRIPT }} />
      </head>
      <body>
        {/* Site-wide entity markup. Per-page FAQPage blocks are emitted by the
            FAQ accordion and are untouched by these. */}
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <JsonLd data={mobileApplicationSchema} />
        <BreadcrumbJsonLd postTitles={postTitles} />
        <div className="grain-overlay" aria-hidden="true" />
        <LenisProvider>
          {/* The new navigation and footer (site v2, row 9077). The home page and the five audience pages
              draw their own, so the gate stands these down on them; the two legal only pages keep the
              link free chrome that row 7729 gave them. */}
          <AudienceGate>
            <ChromeGate legal={<LegalHeader />}>
              <PageHeader />
            </ChromeGate>
          </AudienceGate>
          <RouteTransition>{children}</RouteTransition>
          <AudienceGate>
            <ChromeGate legal={<LegalFooter />}>
              <PageFooter />
            </ChromeGate>
          </AudienceGate>
        </LenisProvider>
        <WaitlistCtaTracker />
        <AttributionCapture />
        {/* Rows 9880 and 9905: where a visitor came from goes into every link to the app's sign up doors, and into the raaydr_ft cookie only for a visitor who agreed. */}
        <FirstTouchLinks />
        {/* Mounted once here rather than on each role page, so the role pages
            themselves are untouched and any page can receive the handoff. */}
        <JoinedModal />
        <ConsentBanner />
        {/* Row 9651 item B: a page change that sticks or lands blank falls back to a plain page load. */}
        <NavSafetyNet />
        {/* Row 9817 item 8: the phone's page change, a CSS fade and lift on the arriving page's main. No view transition. */}
        <PageArrival />
        {/* Vercel Analytics and Speed Insights are cookieless and set no
            identifier, so they are outside PECR's consent requirement and are
            not gated. If either is ever configured to identify visitors, it
            moves behind the banner with the rest. */}
        <SpeedInsights />
        <Analytics />
        {/* Google tag (gtag.js) — GA4 analytics.
            Loads unconditionally but starts fully denied via the Consent Mode
            defaults set in <head>. Denied means no cookies and no identifiers,
            while still letting GA4 model conversions for visitors who decline,
            which is why the tag is held closed rather than withheld. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-EG7SLYLLMY"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EG7SLYLLMY');
          `}
        </Script>
        {/* Meta Pixel. Revoked before init, so no _fbp cookie is set until the
            visitor accepts; see META_PIXEL_SCRIPT for why the order matters. */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {META_PIXEL_SCRIPT("1071993162391254")}
        </Script>
        {/* The <noscript> tracking pixel that used to sit here has been
            removed. It fired an unconditional PageView to Meta from an <img>,
            which no script can gate — and consent cannot be obtained without
            JavaScript in the first place, so it could only ever have tracked
            people who had no way to agree. */}
      </body>
    </html>
  );
}
