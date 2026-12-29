"use client";

import { useEffect, useRef } from "react";
import { releaseGL } from "@/lib/webgl";
import { releaseVideo } from "@/lib/media";

/**
 * A SILHOUETTE FILM WITH REAL TRANSPARENCY (row 9074).
 *
 * `{name}-alpha-stacked.mp4` is 432x1536 H.264: the colour picture is the top half and the alpha
 * matte is the bottom half, as greyscale. H.264 has no alpha channel, and this is the one form that
 * plays on every browser including iPhone Safari, so the frame is drawn into a `<canvas>` with
 * WebGL: the colour comes from the top half, the alpha from the red channel of the bottom half, and
 * the two are combined into one see-through pixel. The film then sits on any colour, with the hair,
 * the beanie and the rim light intact, where a `multiply` blend turned them flat black.
 *
 * THE COLOUR HALF IS STRAIGHT ALPHA (the cream was removed from between the hair strands rather than
 * baked in), so the shader multiplies colour by alpha once, because a canvas holds premultiplied
 * pixels. Multiplying twice, or not at all, makes a dark or a light fringe round the edge.
 *
 * WHAT HAPPENS WHERE THINGS ARE MISSING, so a page never shows a broken box:
 * - Reduced motion: the transparent poster is the whole film. No video is requested at all.
 * - No WebGL, or a browser that cannot play H.264: the poster stays, or, where the browser plays
 *   VP9 with alpha (Chromium builds without H.264, Firefox), `{name}-alpha.webm` plays straight in
 *   a `<video>`, which needs no shader.
 * - Off screen: the video is paused and the draw loop stops (IntersectionObserver).
 *
 * The poster and the canvas are stacked in the same box; the canvas takes over on the first drawn
 * frame, so the swap is not seen.
 */

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}`;
/* v runs 0 to 1 down the picture. The colour is rows 0 to .5 of the video, the matte rows .5 to 1.
   ROW 9127: the matte is not quite black where it should be empty (about 6 levels of haze left by the key), and that
   showed as a faint veil with a straight edge where the canvas ends. Alpha has a floor of .06 and the top is
   rescaled to keep 1.0 opaque, then the colour is multiplied by the NEW alpha, so it stays premultiplied. */
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;a=clamp((a-.06)/.88,0.,1.);gl_FragColor=vec4(c*a,a);}`;

/** the canvas is the colour half of the video: 432x1536 stacked is a 432x768 picture. These are only its first size, before the first layout; `fit` replaces them with the CSS box times the pixel ratio */
const PIC_W = 432;
const PIC_H = 768;

type VideoWithFrames = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
};

export default function AlphaFilm({ name }: { name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<VideoWithFrames>(null);
  const poster = useRef<HTMLImageElement>(null);
  const webm = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid0 = video.current;
    const webm0 = webm.current;
    const inner = start();
    /* ROW 9736: whichever way `start` ended (a browser with neither codec, a shader that would not link, reduced motion), leaving the
       page gives both decoders back. Before, only the path that got as far as the draw loop did, and the others returned no cleanup. */
    return () => {
      inner?.();
      releaseVideo(vid0);
      releaseVideo(webm0);
    };

    function start(): (() => void) | undefined {
      const boxEl = box.current;
      const cv = canvas.current;
      const vid = video.current;
      const posterEl = poster.current;
      const alphaWebm = webm.current;
      if (!boxEl || !cv || !vid || !posterEl || !alphaWebm) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      /* ROW 9736: phones play the film again (row 9682 had switched it off for touch phones, and Ric's iPhone still crashed, so that was not the cause). */

      /* a development double mount runs the cleanup below (which empties the sources) before this runs again: put them back */
      if (!vid.getAttribute("src")) vid.setAttribute("src", `/site-v2/film/${name}-alpha-stacked.mp4`);
      if (!alphaWebm.getAttribute("src")) alphaWebm.setAttribute("src", `/site-v2/film/${name}-alpha.webm`);

      const h264 = !!vid.canPlayType('video/mp4; codecs="avc1.42E01E"');
      const gl = h264
        ? (cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }) as WebGLRenderingContext | null)
        : null;

      let visible = false;
      let frameId = 0;
      let stopped = false;
      let drawn = false;

      /* the VP9 alpha path: nothing to draw, the browser composites the transparency itself */
      if (!gl) {
        if (!alphaWebm.canPlayType('video/webm; codecs="vp9"')) return;
        const showWebm = () => {
          alphaWebm.style.opacity = "1";
          posterEl.style.opacity = "0";
        };
        alphaWebm.addEventListener("playing", showWebm, { once: true });
        const io = new IntersectionObserver(([e]) => {
          visible = !!e?.isIntersecting;
          if (visible) alphaWebm.play().catch(() => undefined);
          else alphaWebm.pause();
        });
        io.observe(boxEl);
        return () => {
          stopped = true;
          io.disconnect();
          /* ROW 9736: give both decoders back. React removes the elements, which does not stop iOS holding them. */
          releaseVideo(alphaWebm);
          releaseVideo(vid);
        };
      }

      const sh = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      };
      const vs = sh(gl.VERTEX_SHADER, VERT);
      const fs = sh(gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) return;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      /* a 432x1536 video is not a power of two, so no mipmaps and no repeat */
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(prog, "t"), 0);
      gl.clearColor(0, 0, 0, 0);

      /*
       * ROW 9147 (Ric's iPhone, devicePixelRatio 3): the drawing buffer is sized to the canvas's own CSS box times
       * the device pixel ratio, and `gl.viewport` follows the BUFFER after every resize and on every frame, so the
       * picture is always drawn into exactly the box the poster fills. Before this the buffer was a fixed 432x768
       * and the viewport was set once to those numbers, which is right only while the two agree; a phone that
       * rounds the CSS box, rotates or changes zoom left them out of step. The canvas box and the poster box are
       * the same CSS rule (`.af-poster, .af-cv`), so the crop cannot differ between them.
       */
      const fit = () => {
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const w = Math.max(2, Math.min(1600, Math.round(r.width * dpr)));
        const h = Math.max(2, Math.min(2848, Math.round(r.height * dpr)));
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
          drawn = false;
        }
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      };
      fit();

      const draw = () => {
        if (stopped || vid.readyState < 2) return;
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.clear(gl.COLOR_BUFFER_BIT);
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
        } catch {
          return;
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!drawn) {
          drawn = true;
          cv.style.opacity = "1";
          posterEl.style.opacity = "0";
        }
      };

      const ro = new ResizeObserver(() => {
        fit();
        draw();
      });
      ro.observe(cv);

      const loop = () => {
        draw();
        if (stopped || !visible) return;
        frameId = vid.requestVideoFrameCallback ? vid.requestVideoFrameCallback(loop) : requestAnimationFrame(loop);
      };
      const start = () => {
        cancelLoop();
        vid.muted = true;
        vid.play().then(() => {
          if (visible && !stopped) loop();
        }, () => undefined);
      };
      const cancelLoop = () => {
        if (!frameId) return;
        if (vid.cancelVideoFrameCallback) vid.cancelVideoFrameCallback(frameId);
        else cancelAnimationFrame(frameId);
        frameId = 0;
      };

      const io = new IntersectionObserver(([e]) => {
        visible = !!e?.isIntersecting;
        if (visible) start();
        else {
          cancelLoop();
          vid.pause();
        }
      });
      io.observe(boxEl);

      return () => {
        stopped = true;
        io.disconnect();
        ro.disconnect();
        cancelLoop();
        /* ROW 9736: pause, drop the source and `load()`, for both videos, so iOS frees the decoders when the page is left */
        releaseVideo(vid);
        releaseVideo(alphaWebm);
        releaseGL(gl);
      };
    }
  }, [name]);

  return (
    <div className="af" ref={box} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={poster} className="af-poster" src={`/site-v2/film/${name}-poster.webp`} alt="" />
      <canvas ref={canvas} className="af-cv" width={PIC_W} height={PIC_H} />
      <video
        ref={video}
        className="af-src"
        muted
        loop
        playsInline
        preload="none"
        src={`/site-v2/film/${name}-alpha-stacked.mp4`}
        tabIndex={-1}
      />
      <video
        ref={webm}
        className="af-webm"
        muted
        loop
        playsInline
        preload="none"
        src={`/site-v2/film/${name}-alpha.webm`}
        tabIndex={-1}
      />
    </div>
  );
}
