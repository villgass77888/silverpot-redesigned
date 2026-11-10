'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
/* Top half = colour, bottom half = matte (scripts/mask-film.py writes this layout). Output is premultiplied. */
const FRAG =
  'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=texture2D(t,vec2(v.x,.5+v.y*.5)).r;a=smoothstep(.06,.94,a);gl_FragColor=vec4(c*a,a);}';

function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return gl;
}

/**
 * Masked video. Plays a stacked-alpha MP4 through WebGL, so transparency works in every
 * browser (Safari included). Shows the masked poster until the first frame is ready, with
 * reduced motion, without WebGL, and if autoplay is refused. Loads only near the viewport
 * and pauses off screen.
 */
export function FilmLoop({
  src,
  poster,
  width,
  height,
  className,
  style,
  alt = '',
  loop = true,
  playing,
  onEnded,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  alt?: string;
  loop?: boolean;
  /** Override: false holds the first frame, true plays. Default: play while in view. */
  playing?: boolean;
  onEnded?: () => void;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const ended = useRef(onEnded);
  useEffect(() => {
    ended.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px' });
    const b = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '80px' });
    a.observe(el);
    b.observe(el);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!near) return;
    const cv = canvas.current;
    const el = root.current;
    if (!cv || !el) return;
    const gl = setup(cv);
    if (!gl) return;
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.loop = loop;
    v.preload = 'auto';
    v.src = src;
    video.current = v;
    let raf = 0;
    let cb = 0;
    const draw = () => {
      if (v.readyState < 2) return;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      el.dataset.live = '';
    };
    const hasRvfc = typeof v.requestVideoFrameCallback === 'function';
    const tick = () => {
      draw();
      if (hasRvfc) cb = v.requestVideoFrameCallback(tick);
      else if (!(v as HTMLVideoElement).paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => tick();
    const onLoaded = () => {
      cv.width = v.videoWidth;
      cv.height = v.videoHeight / 2;
      gl.viewport(0, 0, cv.width, cv.height);
      draw();
    };
    const onEnd = () => ended.current?.();
    v.addEventListener('loadeddata', onLoaded);
    v.addEventListener('play', onPlay);
    v.addEventListener('ended', onEnd);
    return () => {
      v.removeEventListener('loadeddata', onLoaded);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('ended', onEnd);
      cancelAnimationFrame(raf);
      if (hasRvfc && cb) v.cancelVideoFrameCallback(cb);
      v.pause();
      v.removeAttribute('src');
      v.load();
      video.current = null;
      delete el.dataset.live;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [near, src, loop]);

  const want = playing ?? true;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView && want) {
      if (!loop && v.ended) v.currentTime = 0;
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, want, near, loop, src]);

  return (
    <span
      ref={root}
      className={cn('film-loop', className)}
      style={{ aspectRatio: `${width} / ${height}`, ...style }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized, already-optimised alpha WebP */}
      <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" />
      <canvas ref={canvas} width={width} height={height} />
    </span>
  );
}
