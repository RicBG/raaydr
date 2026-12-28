import type { ReactNode } from "react";

/*
 * The two signed off marks of the platform, path data copied unchanged from raaydr-platform
 * `apps/web/src/components/listening/RaaydrIcon.tsx`: the Must hear note, option P (15 November, board rows 6084 and 6101,
 * `MUST_HEAR_PATHS`) and the Cosign signature, option B, "Signed on the line" (board row 6082, `COSIGN_PATHS`).
 * 24 box, 1.8 stroke, round caps and joins, no fill, `currentColor`. Do not redraw them.
 */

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
