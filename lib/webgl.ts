/*
 * ONE PLACE FOR THE RULES ABOUT WEBGL (row 9682, Ric on his iPhone: the site crashed while cycling between pages).
 *
 * Two rules, and every canvas on the site goes through them:
 *
 * 1. A TOUCH PHONE GETS NO WEBGL AT ALL. iOS Safari allows a small number of WebGL contexts per tab and kills the canvas, or the whole
 *    tab, when that number or the GPU memory is passed. Every WebGL surface here has a static stand-in, and a phone keeps it. Motion
 *    that needs the GPU can come back one page at a time once it has been proven on a real iPhone. Detection is the input device, not
 *    the width: a narrow desktop window still gets the light, a phone in landscape still does not.
 * 2. EVERY CONTEXT IS RELEASED ON UNMOUNT. Dropping a canvas from the page does not free its context: the browser frees it when it
 *    next collects garbage, which on a phone is later than the next page change. `releaseGL` loses the context on the spot and
 *    drops the GPU's buffers, so cycling through pages cannot pile contexts up.
 */

/** True on a phone or a small tablet held by hand: the primary pointer is coarse and the screen is small. Safe on the server (false). */
export function isTouchPhone(): boolean {
  if (typeof window === "undefined" || typeof matchMedia !== "function") return false;
  if (!matchMedia("(pointer: coarse)").matches) return false;
  const s = window.screen;
  const short = s ? Math.min(s.width, s.height) : Math.min(window.innerWidth, window.innerHeight);
  return short <= 820;
}

/** May this visitor be given a WebGL canvas at all? Call before `getContext`, and keep the static stand-in when it says no. */
export function webglAllowed(): boolean {
  return !isTouchPhone();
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
