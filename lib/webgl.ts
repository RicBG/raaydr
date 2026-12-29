/*
 * ONE PLACE FOR THE RULES ABOUT WEBGL AND THE PHONE (rows 9682 and 9736, Ric on his iPhone: the site crashed while cycling between pages).
 *
 * 1. EVERY CONTEXT IS RELEASED ON UNMOUNT. Dropping a canvas from the page does not free its context: the browser frees it when it
 *    next collects garbage, which on a phone is later than the next page change. `releaseGL` loses the context on the spot and
 *    drops the GPU's buffers, so cycling through pages cannot pile contexts up.
 * 2. A TOUCH PHONE GETS WEBGL AGAIN (row 9767). Row 9682 had switched it off for phones; the crash went on, and the cause was found in
 *    WebKit as the page change animation (see `RouteTransition`), so Ric wants the motion back. `isTouchPhone` now decides only that
 *    page change. Detection is the input device, not the width.
 */

/** True on a phone or a small tablet held by hand: the primary pointer is coarse and the screen is small. Safe on the server (false). */
export function isTouchPhone(): boolean {
  if (typeof window === "undefined" || typeof matchMedia !== "function") return false;
  if (!matchMedia("(pointer: coarse)").matches) return false;
  const s = window.screen;
  const short = s ? Math.min(s.width, s.height) : Math.min(window.innerWidth, window.innerHeight);
  return short <= 820;
}

/** Lose the context now and give the GPU its memory back. Accepts the context or its canvas. Never throws. */
export function releaseGL(target: WebGLRenderingContext | WebGL2RenderingContext | HTMLCanvasElement | null | undefined): void {
  if (!target) return;
  try {
    const gl =
      typeof HTMLCanvasElement !== "undefined" && target instanceof HTMLCanvasElement
        ? ((target.getContext("webgl2") || target.getContext("webgl")) as WebGLRenderingContext | null)
        : (target as WebGLRenderingContext);
    if (!gl || gl.isContextLost()) return; /* losing a context twice raises INVALID_OPERATION in the console (seen in WebKit, row 9736) */
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* a context already gone is the goal */
  }
}
