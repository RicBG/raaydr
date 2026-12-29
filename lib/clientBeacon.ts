import { CLIENT_LOG_PATH, stackTop, type ClientLogKind, type ClientReport } from "@/lib/clientLog";

/*
 * THE CLIENT ERROR BEACON, THE BROWSER HALF (row 9736). Installed once by `instrumentation-client.ts`, which Next runs before the page
 * hydrates, so an error during start-up is seen too. The pure shapes and the server's line are in `lib/clientLog.ts`.
 *
 * WHAT IT CATCHES, and why the last one matters most. A JavaScript error, an unhandled promise rejection and the React error boundary
 * all arrive as events. A tab that iOS Safari kills for memory arrives as NOTHING: no error, no `pagehide`. So the page writes a note
 * about itself into `sessionStorage` every few seconds and deletes it on `pagehide`. A load that finds a note left by the previous
 * load knows that one died without saying goodbye, and reports it as `died`, with where it was, how many page changes it had made, and
 * whether it was in the background (`hidden`, an ordinary discard) or on screen (a crash). Storage can throw; every use is wrapped.
 *
 * It sends at most 25 reports a load and never the same message twice in a row. It stores no identifier and reads no query string.
 */

type State = { pages: number; started: number; sent: number; last: string; installed: boolean; left: boolean };
type Mem = { usedJSHeapSize?: number; jsHeapSizeLimit?: number };

const NOTE = "raaydr.alive";
const MAX_REPORTS = 25;
const TICK_MS = 5000;

function state(): State {
  const w = window as unknown as { __raaydrBeacon?: State };
  return (w.__raaydrBeacon ??= { pages: 0, started: Date.now(), sent: 0, last: "", installed: false, left: false });
}

function snapshot(kind: ClientLogKind, message: string, stack: string): ClientReport {
  const s = state();
  const mem = (performance as unknown as { memory?: Mem }).memory;
  const videos = Array.from(document.querySelectorAll("video"));
  return {
    kind,
    path: location.pathname,
    message,
    stack,
    pages: s.pages,
    up: Math.round((Date.now() - s.started) / 1000),
    heapMb: mem?.usedJSHeapSize ? mem.usedJSHeapSize / 1048576 : null,
    heapLimitMb: mem?.jsHeapSizeLimit ? mem.jsHeapSizeLimit / 1048576 : null,
    videos: videos.length,
    playing: videos.filter((v) => !v.paused && !v.ended).length,
    canvases: document.querySelectorAll("canvas").length,
  };
}

function send(report: ClientReport): void {
  try {
    const s = state();
    const key = `${report.kind}|${report.message}`;
    if (s.sent >= MAX_REPORTS || (report.kind !== "died" && key === s.last)) return;
    s.sent += 1;
    s.last = key;
    const body = JSON.stringify(report);
    if (navigator.sendBeacon && navigator.sendBeacon(CLIENT_LOG_PATH, new Blob([body], { type: "text/plain" }))) return;
    void fetch(CLIENT_LOG_PATH, { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => undefined);
  } catch {
    /* a report that cannot be sent is dropped; the beacon must never be the thing that breaks a page */
  }
}

/** For the React error boundary. */
export function reportBoundaryError(error: Error & { digest?: string }): void {
  if (typeof window === "undefined") return;
  send(snapshot("boundary", `${error?.name ?? "Error"}: ${error?.message ?? ""}${error?.digest ? ` (digest ${error.digest})` : ""}`, stackTop(error?.stack)));
}

/** Called by `instrumentation-client.ts` on every client side page change. */
export function notePageChange(): void {
  if (typeof window === "undefined") return;
  state().pages += 1;
  writeNote();
}

function writeNote(): void {
  try {
    const s = state();
    if (s.left) return; /* after `pagehide` the note must stay deleted: Chromium raises `visibilitychange` AFTER it */
    sessionStorage.setItem(
      NOTE,
      JSON.stringify({ path: location.pathname, pages: s.pages, up: Math.round((Date.now() - s.started) / 1000), at: Date.now(), hidden: document.visibilityState === "hidden" }),
    );
  } catch {
    /* private mode: no death detection, everything else still works */
  }
}

function clearNote(): void {
  try {
    sessionStorage.removeItem(NOTE);
  } catch {
    /* nothing to clear */
  }
}

export function installClientBeacon(): void {
  if (typeof window === "undefined") return;
  const s = state();
  if (s.installed) return;
  s.installed = true;

  /* a note left by the previous load of this tab means it never said pagehide */
  try {
    const left = sessionStorage.getItem(NOTE);
    if (left) {
      const prev = JSON.parse(left) as ClientReport["prev"];
      send({ ...snapshot("died", "previous load ended without pagehide", ""), prev });
    }
  } catch {
    /* unreadable note: ignore */
  }
  writeNote();

  window.addEventListener("error", (e) => {
    const where = e.filename ? ` @ ${String(e.filename).split("/").slice(-2).join("/")}:${e.lineno}:${e.colno}` : "";
    send(snapshot("error", `${e.message || "error"}${where}`, stackTop(e.error?.stack)));
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = e.reason as { name?: string; message?: string; stack?: string } | string | undefined;
    const msg = typeof r === "string" ? r : `${r?.name ?? "rejection"}: ${r?.message ?? ""}`;
    send(snapshot("rejection", msg, typeof r === "string" ? "" : stackTop(r?.stack)));
  });
  /* WebKit builds that raise it say so before the tab is discarded */
  window.addEventListener("memorywarning", () => send(snapshot("lowmemory", "memorywarning", "")));

  window.addEventListener("pagehide", (e) => {
    send(snapshot("pagehide", e.persisted ? "persisted" : "left", ""));
    state().left = true;
    clearNote();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      state().left = false;
      writeNote();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && !state().left) send(snapshot("hidden", "background", ""));
    writeNote();
  });
  window.setInterval(writeNote, TICK_MS);
}
