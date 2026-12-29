import { CLIENT_LOG_MAX_BYTES, formatClientLogLine, parseClientReport } from "@/lib/clientLog";

/*
 * ROW 9736. One report from the browser, one `console.log` line, nothing stored. Riz reads them in the Vercel runtime logs by
 * searching `CLIENT_LOG`. The body arrives as `text/plain` from `navigator.sendBeacon`, which avoids a preflight, so it is parsed here
 * rather than trusted to be JSON. Always answers 204 so a bad report never shows the visitor anything.
 */
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > CLIENT_LOG_MAX_BYTES) return new Response(null, { status: 204 });
    const text = (await request.text()).slice(0, CLIENT_LOG_MAX_BYTES);
    const report = parseClientReport(JSON.parse(text));
    if (report) console.log(formatClientLogLine(report, request.headers.get("user-agent")));
  } catch {
    /* an unreadable report is dropped */
  }
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}
