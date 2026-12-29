import { FULLSCREEN_VERTEX, LIGHT_FRAGMENT } from "./lightShader";
import { releaseGL } from "@/lib/webgl";

/*
 * THE SCENE: ONE WEBGL LIGHT FIELD, ONE FRAME LOOP, SHARED BY EVERY SECTION OF THE HOME PAGE.
 *
 * Ported from prototype v0.21 (`site-prototype/main.js`, the `li` canvas, the pointer trail, the
 * `L` easing and `frame`). Board rows 8789 and 8803.
 *
 * WHY IT IS ONE MODULE AND NOT A COMPONENT PER SECTION. In the prototype the colour behind the
 * hero, behind "What RAAYDR is", behind the calculator and behind Join now is the SAME light
 * field, moved and resized by scroll position, so a section cannot own it. The engine draws it;
 * each section answers one question per frame: "where should the light be right now?"
 * (`SceneHost.scene`). Later steps add sections by returning a state from there, and nothing in
 * this file changes.
 *
 * THE DOT FIELD IS NOT PORTED. v0.21 draws a second canvas (`dt`) of 42,000 silhouette dots, but
 * its `dots()` begins `if(true)return{...al:0...}`, so it has never drawn a dot on any page. The
 * silhouette points (`public/site-v2/points.js`) stay in the repository for the one place
 * that still reads their layout. Reading the prototype: `main.js`, function `dots`.
 */

/** Where the light is: size, position, hollow edge, tint and strength. All in screen heights. */
export type LightState = {
  /** strength, 0 off to about 1.1 */
  w: number;
  /** size */
  f: number;
  x: number;
  y: number;
  /** hollow edge radius */
  e: number;
  /** tint mix, 0 is the full spectrum */
  k: number;
  /** tint colour */
  c: [number, number, number];
  /** horizontal stretch */
  ax: number;
};

export type SceneFrame = {
  /** scroll position in px */
  sy: number;
  /** seconds since the engine started */
  t: number;
  /** performance.now() */
  n: number;
  W: number;
  H: number;
  /** a phone layout, 760px and under */
  ph: boolean;
  calm: boolean;
  /** the opening has bloomed: the page may show its words */
  lit: boolean;
};

export type SceneHost = {
  /** Called once per frame. Move the DOM that follows scroll, and say where the light goes. */
  scene: (f: SceneFrame) => LightState | null;
  /** True while a section covers the whole screen with its own background: skip the draw. */
  covered?: (f: SceneFrame) => boolean;
};

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  host: SceneHost;
  /** `?still` in the prototype: draw one frame, never loop. Used by the capture scripts. */
  still: boolean;
};

type Trail = { x: number; y: number; u: number; v: number; l: number };

type Program = { o: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

function program(gl: WebGLRenderingContext, vs: string, fs: string): Program {
  const o = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type);
    if (!s) throw new Error("no shader");
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
    }
    gl.attachShader(o, s);
  }
  gl.linkProgram(o);
  const u: Program["u"] = {};
  const n = gl.getProgramParameter(o, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(o, i);
    if (!info) continue;
    const k = info.name.replace("[0]", "");
    u[k] = gl.getUniformLocation(o, k);
  }
  return { o, u };
}

export type Engine = {
  /** Re-read the window size. Call from a resize handler and after fonts load. */
  resize: () => void;
  /** The opening has bloomed: the light may be drawn at full strength. */
  light: () => void;
  /** The opening is over and the page is open: from here a slow machine gets a lighter picture. */
  opened: () => void;
  destroy: () => void;
};

export function createEngine({ canvas, host, still }: EngineOptions): Engine {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = innerWidth;
  let H = innerHeight;
  let ph = W <= 760;
  let lit = false;
  let open = false;
  let litA = 0;

  /* ROW 9736: phones get the light again (row 9682 had turned it off for touch phones; the crash did not stop, so it was not the cause).
     Without WebGL at all the canvas is marked and `site-v2.css` paints the still stand-in behind it. */
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) canvas.dataset.gl = "off";
  let prog: Program | null = null;
  if (gl) {
    prog = program(gl, FULLSCREEN_VERTEX, LIGHT_FRAGMENT);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(prog.o);
    const i = gl.getAttribLocation(prog.o, "a");
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0);
  }

  /* A slower machine gets a lighter picture, not a jerky one. */
  let quality = 1;
  const sizeGL = () => {
    const s = (ph ? 0.62 : 0.46) * quality;
    canvas.width = Math.round(W * s);
    canvas.height = Math.round(H * s);
  };
  sizeGL();

  /* The pointer. With nobody touching, a slow hand wanders. */
  const trail: Trail[] = Array.from({ length: 10 }, () => ({ x: 9, y: 9, u: 0, v: 0, l: 0 }));
  let ti = 0;
  let px = 0.1;
  let py = -0.1;
  let lastIn = -9e3;
  let tx = 0.1;
  let ty = -0.1;
  let lt = 0;
  const hit = (x: number, y: number) => {
    lastIn = performance.now();
    tx = (x - W / 2) / H;
    ty = (y - H / 2) / H;
  };
  const onMove = (e: PointerEvent) => hit(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) hit(t.clientX, t.clientY);
  };
  const onDown = (e: PointerEvent) => {
    hit(e.clientX, e.clientY);
    px = tx;
    py = ty;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      ti = (ti + 1) % 10;
      const t = trail[ti];
      t.x = px + Math.cos(a) * 0.09;
      t.y = py + Math.sin(a) * 0.09;
      t.u = Math.cos(a) * 0.3;
      t.v = Math.sin(a) * 0.3;
      t.l = 1;
    }
  };
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("touchmove", onTouch, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  const hand = (n: number) => {
    const idle = n - lastIn > 2600;
    if (idle) {
      const a = n / 1000;
      tx = Math.sin(a * 0.63) * 0.42 * Math.min(1.4, W / H) + Math.sin(a * 1.7) * 0.07;
      ty = Math.cos(a * 0.81) * 0.26 + Math.sin(a * 2.1) * 0.05;
    }
    const ox = px;
    const oy = py;
    const k = idle ? 0.05 : 0.2;
    px += (tx - px) * k;
    py += (ty - py) * k;
    const vx = px - ox;
    const vy = py - oy;
    const sp = Math.hypot(vx, vy);
    if (n - lt > 42 && sp > 0.0015) {
      lt = n;
      ti = (ti + 1) % 10;
      const t = trail[ti];
      t.x = px;
      t.y = py;
      const c = Math.min(1, 0.34 / (sp * 13 + 1e-6));
      t.u = vx * 13 * c;
      t.v = vy * 13 * c;
      t.l = 1;
    }
    for (const t of trail) t.l *= 0.962;
  };

  /* The light's own state, eased toward whatever the sections ask for. */
  const L: LightState & { r: number; g: number; b: number } = {
    w: 0,
    f: 0.2,
    x: 0,
    y: 0,
    e: 0,
    k: 0,
    r: 1,
    g: 0.5,
    b: 0.2,
    ax: 1,
    c: [1, 0.5, 0.2],
  };
  const idle: LightState = { w: 0, f: 0.5, x: 0, y: 0, e: 0, k: 0, c: [1, 0.5, 0.2], ax: 1 };

  const T0 = performance.now();
  let pt = T0;
  let raf = 0;
  let frames = 0;
  let span = 0;
  const trailPos = new Float32Array(40);
  const trailLife = new Float32Array(10);

  const frame = (n: number) => {
    const d = Math.max(0, Math.min(0.1, (n - pt) / 1000));
    pt = n;
    const f: SceneFrame = {
      sy: scrollY,
      t: (n - T0) / 1000,
      n,
      W,
      H,
      ph,
      calm,
      lit,
    };
    hand(n);
    const g = host.scene(f) ?? idle;

    litA += ((lit ? 1 : 0) - litA) * (lit ? 0.07 : 1);
    const e = still ? 1 : 0.12;
    L.w += (g.w * litA - L.w) * e;
    L.f += (g.f * (lit ? 1 : 0.4) - L.f) * e;
    L.x += (g.x - L.x) * e;
    L.y += (g.y - L.y) * e;
    L.e += (g.e - L.e) * e;
    L.k += (g.k - L.k) * e;
    L.ax += (g.ax - L.ax) * e;
    L.r += (g.c[0] - L.r) * e;
    L.g += (g.c[1] - L.g) * e;
    L.b += (g.c[2] - L.b) * e;

    const covered = host.covered?.(f) ?? false;
    if (gl && prog && !covered && !gl.isContextLost()) {
      const u = prog.u;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uR, canvas.width, canvas.height);
      gl.uniform2f(u.uC, L.x, L.y);
      gl.uniform1f(u.uT, calm ? 4 : f.t + 3);
      gl.uniform1f(u.uF, L.f);
      gl.uniform1f(u.uE, L.e);
      gl.uniform1f(u.uW, L.w);
      gl.uniform1f(u.uK, L.k);
      gl.uniform1f(u.uX, L.ax);
      gl.uniform3f(u.uTi, L.r, L.g, L.b);
      trail.forEach((a, i) => {
        trailPos[i * 4] = a.x;
        trailPos[i * 4 + 1] = a.y;
        trailPos[i * 4 + 2] = a.u;
        trailPos[i * 4 + 3] = a.v;
        trailLife[i] = a.l;
      });
      gl.uniform4fv(u.uP, trailPos);
      gl.uniform1fv(u.uL, trailLife);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* A slower machine gets a lighter picture, not a jerky one. */
    if (open) {
      frames++;
      span += d;
      if (span > 2.5) {
        if (frames / span < 40 && quality > 0.5) {
          quality *= 0.78;
          sizeGL();
        }
        frames = 0;
        span = 0;
      }
    }
    if (!still) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    resize() {
      W = innerWidth;
      H = innerHeight;
      ph = W <= 760;
      sizeGL();
    },
    light() {
      lit = true;
    },
    opened() {
      open = true;
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("touchmove", onTouch);
      removeEventListener("pointerdown", onDown);
      /* ROW 9682: dropping the canvas from the page does not free its context. Lose it now. */
      releaseGL(gl);
    },
  };
}
