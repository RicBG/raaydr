/*
 * THE CLIENT ERROR BEACON, THE PURE HALF (row 9736).
 *
 * Ric's iPhone still lost the page after row 9682 removed WebGL from touch phones, and nothing here could see a phone tab die: iOS kills it
 * without an error event. So the browser sends a few lines to `/api/client-log`, which writes ONE `console.log` line per report, and
 * Riz reads them from the Vercel runtime logs. No database, no third party, no identifier: the address of the page (no query string),
 * the browser's own user agent string, and the numbers listed in `ClientReport`.
 *
 * This file holds the shapes and the two functions both sides use, so they can be tested without a browser or a server.
 */

export const CLIENT_LOG_PATH = "/api/client-log";
/** The route refuses a body larger than this; a report is a few hundred bytes. */
export const CLIENT_LOG_MAX_BYTES = 4096;

export const CLIENT_LOG_KINDS = [
  "error", //            window `error`
  "rejection", //        window `unhandledrejection`
  "boundary", //         the React error boundary (app/error.tsx, app/global-error.tsx)
  "pagehide", //         the page is being left or discarded: a breadcrumb, not a fault
  "hidden", //           the tab went to the background: a breadcrumb
  "lowmemory", //        the browser said `memorywarning` where it does (some WebKit builds)
  "died", //             the PREVIOUS load of this tab never said pagehide: it was killed, or the phone discarded it (`prev.hidden` says whether it was in the background, which is an ordinary discard and not a crash)
] as const;
export type ClientLogKind = (typeof CLIENT_LOG_KINDS)[number];

export type ClientReport = {
  kind: ClientLogKind;
  /** `location.pathname` only: never the query string or the hash. */
  path: string;
  message: string;
  /** The first lines of the stack. */
  stack: string;
  /** Client side page changes since this load began. */
  pages: number;
  /** Seconds since this load began. */
  up: number;
  /** `performance.memory`, where the browser has it (Chromium only; WebKit has none), in megabytes. */
  heapMb: number | null;
  heapLimitMb: number | null;
  /** `<video>` elements in the document and how many are playing, `<canvas>` elements. */
  videos: number;
  playing: number;
  canvases: number;
  /** For `died` only: what the previous load last wrote down about itself. */
  prev?: { path: string; pages: number; up: number; at: number; hidden: boolean };
};

const clip = (v: unknown, max: number): string => String(v ?? "").replace(/[\r\n\t]+/g, " ").slice(0, max);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10) / 10 : null);

/** The first few lines of a stack, whatever the browser's format, and short. */
export function stackTop(stack: unknown, lines = 4): string {
  return clip(
    String(stack ?? "")
      .split("\n")
      .slice(0, lines)
      .join(" | "),
    400,
  );
}

/** Turn whatever arrived into a clean report, or null when it is not one. Never trusts a field. */
export function parseClientReport(input: unknown): ClientReport | null {
  if (!input || typeof input !== "object") return null;
  const r = input as Record<string, unknown>;
  const kind = CLIENT_LOG_KINDS.find((k) => k === r.kind);
  if (!kind) return null;
  const rawPath = clip(r.path, 200);
  const path = rawPath.split(/[?#]/)[0] || "/";
  const out: ClientReport = {
    kind,
    path,
    message: clip(r.message, 300),
    stack: clip(r.stack, 400),
    pages: Math.max(0, Math.min(100000, Math.round(Number(r.pages) || 0))),
    up: Math.max(0, Math.min(10_000_000, Math.round(Number(r.up) || 0))),
    heapMb: num(r.heapMb),
    heapLimitMb: num(r.heapLimitMb),
    videos: Math.max(0, Math.min(1000, Math.round(Number(r.videos) || 0))),
    playing: Math.max(0, Math.min(1000, Math.round(Number(r.playing) || 0))),
    canvases: Math.max(0, Math.min(1000, Math.round(Number(r.canvases) || 0))),
  };
  const p = r.prev as Record<string, unknown> | undefined;
  if (kind === "died" && p && typeof p === "object") {
    out.prev = {
      path: clip(p.path, 200).split(/[?#]/)[0] || "/",
      pages: Math.max(0, Math.min(100000, Math.round(Number(p.pages) || 0))),
      up: Math.max(0, Math.min(10_000_000, Math.round(Number(p.up) || 0))),
      at: Math.max(0, Math.round(Number(p.at) || 0)),
      hidden: p.hidden === true,
    };
  }
  return out;
}

/** The ONE line the route writes. A fixed prefix so the Vercel log search is `CLIENT_LOG`. */
export function formatClientLogLine(report: ClientReport, userAgent: string | null): string {
  return `CLIENT_LOG ${JSON.stringify({ ...report, ua: clip(userAgent, 200) })}`;
}
