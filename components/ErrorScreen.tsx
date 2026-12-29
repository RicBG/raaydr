"use client";

import { useEffect } from "react";
import { reportBoundaryError } from "@/lib/clientBeacon";

/*
 * THE SCREEN A VISITOR SEES IF A PAGE FAILS (row 9682). There was no error boundary anywhere on the site, so a page that threw while
 * rendering left a blank white tab with nothing to press. Now, in order:
 *
 * 1. The first failure on an address, in a tab, is retried once on its own with no screen at all, because most failures here are a
 *    chunk or a GPU that gave up for a moment and a second try works.
 * 2. A second failure shows this: the words and one button that reloads the page the plain way.
 *
 * The retry is remembered per address in `sessionStorage`, so it can never loop. Storage can throw (private mode), which is treated as
 * "already tried", so the visitor sees the button rather than a loop.
 */
const KEY = "raaydr.errorRetry";

function alreadyRetried(path: string): boolean {
  try {
    const seen = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Record<string, number>;
    if (seen[path] && Date.now() - seen[path] < 60_000) return true;
    seen[path] = Date.now();
    sessionStorage.setItem(KEY, JSON.stringify(seen));
    return false;
  } catch {
    return true;
  }
}

export default function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    reportBoundaryError(error); /* row 9736: the trace Riz reads in the Vercel logs */
    if (!alreadyRetried(location.pathname)) reset();
  }, [error, reset]);

  return (
    <main
      role="alert"
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "#15151a",
        color: "#f5f2ec",
        font: "400 18px/1.5 General, Arial, sans-serif",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 440, display: "grid", gap: 16, justifyItems: "center" }}>
        <h1 style={{ margin: 0, font: "600 clamp(32px, 8vw, 48px)/1 Clash, Arial, sans-serif", letterSpacing: "-0.03em" }}>
          That page did not load
        </h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Nothing is lost. Reload and it will be back.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            minHeight: 54,
            padding: "0 28px",
            border: 0,
            borderRadius: 60,
            background: "#7c4dff",
            color: "#fff",
            font: "500 17px General, Arial, sans-serif",
            cursor: "pointer",
          }}
        >
          Reload the page
        </button>
      </div>
    </main>
  );
}
