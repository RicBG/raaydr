/*
 * THE DAY ONE DOT FIELD behind "Be a Day One." Ported from prototype v0.21 (`main.js`, `var BR`, board
 * row 8820). A staggered grid of white points on its own transparent canvas; each point swells and
 * brightens as a slow wave of noise passes through it, so the block reads as a quiet shimmer over the
 * light field behind.
 *
 * ONE CANVAS, ITS OWN CONTEXT, and it is only drawn while its section is on screen (the caller decides).
 * The grid is seeded with a fixed number sequence so it lays out the same every time, exactly as the
 * prototype does, and is capped at 60,000 points however large the screen.
 */

import { releaseGL, webglAllowed } from "@/lib/webgl";

const VERTEX = `precision highp float;attribute vec2 aP;attribute float aR;uniform vec2 uR;uniform float uT,uD;varying float vP;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}void main(){float ph=n(aP/(400.*uD))*3.;float t=uT*.2-ph+(aR-.5)*.15,c=fract(t)-.5,p=exp(-(c*c)/.04);vP=p;vec2 d=vec2(cos(aR*6.2832),sin(aR*6.2832));vec2 q=aP+d*p*20.*uD;vec2 k=q/uR*2.-1.;gl_Position=vec4(k.x,-k.y,0,1);gl_PointSize=1.*uD*(1.+3.*p);}`;

const FRAGMENT = `precision mediump float;varying float vP;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.82,r)*(.35+.65*vP);gl_FragColor=vec4(vec3(1.)*a,a);}`;

export type DayOneDots = {
  size: () => void;
  draw: (seconds: number) => void;
  destroy: () => void;
};

export function createDayOneDots(canvas: HTMLCanvasElement): DayOneDots | null {
  /* ROW 9682: no WebGL on a touch phone; the section keeps its flat black and the dots are simply not drawn. */
  if (!webglAllowed()) return null;
  const g = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!g) return null;

  const o = g.createProgram();
  for (const [type, src] of [
    [g.VERTEX_SHADER, VERTEX],
    [g.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const s = g.createShader(type);
    if (!s) return null;
    g.shaderSource(s, src);
    g.compileShader(s);
    g.attachShader(o, s);
  }
  g.linkProgram(o);
  g.useProgram(o);

  let count = 0;
  const positions = g.createBuffer();
  const randoms = g.createBuffer();
  g.enable(g.BLEND);
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const uT = g.getUniformLocation(o, "uT");

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const hh = canvas.clientHeight;
    if (!w) return;
    canvas.width = w * d;
    canvas.height = hh * d;
    const P: number[] = [];
    const R: number[] = [];
    let seed = 1234.5678;
    const rn = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    let s = innerWidth <= 760 ? 9 : 8;
    while ((w / s) * (hh / (s * 0.866)) > 60000) s *= 1.5;
    for (let y = -64, j = 0; y < hh + 64; y += s * 0.866, j++) {
      for (let x = -64 + (j % 2) * s * 0.5; x < w + 64; x += s) {
        P.push((x + (rn() - 0.5) * s * 0.3) * d, (y + (rn() - 0.5) * s * 0.3) * d);
        R.push(rn());
      }
    }
    count = R.length;
    g.bindBuffer(g.ARRAY_BUFFER, positions);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(P), g.STATIC_DRAW);
    let a = g.getAttribLocation(o, "aP");
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ARRAY_BUFFER, randoms);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(R), g.STATIC_DRAW);
    a = g.getAttribLocation(o, "aR");
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 1, g.FLOAT, false, 0, 0);
    g.uniform2f(g.getUniformLocation(o, "uR"), canvas.width, canvas.height);
    g.uniform1f(g.getUniformLocation(o, "uD"), d);
  };

  return {
    size,
    draw(seconds) {
      if (!count) size();
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      g.uniform1f(uT, seconds);
      g.drawArrays(g.POINTS, 0, count);
    },
    /* ROW 9682: this said "nothing to release, React removes the canvas". Removing a canvas does not free its context; the browser
       does that when it next collects garbage, which on a phone is after the next page change. Each audience page builds two of these. */
    destroy() {
      g.deleteBuffer(positions);
      g.deleteBuffer(randoms);
      g.deleteProgram(o);
      releaseGL(g);
    },
  };
}
