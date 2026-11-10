/**
 * Path generators for the pop shapes (docs/POP_DESIGN.md).
 * Pure functions: safe in server components and in effects.
 * Every generator takes a seed and jitters a little, so no two edges are machine-perfect.
 */

const f = (n: number) => +n.toFixed(2);

/** Small deterministic PRNG, so server and client draw the same imperfections. */
export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/**
 * Spiky ellipse. Each flank between tips curves inwards (the "spiky inward curve" in the sketch).
 * depth is a fraction of the radius.
 */
export function burstPath(w: number, h: number, spikes = 44, depth = 0.14, seed = 1, jitter = 0.35) {
  const r = rng(seed);
  const cx = w / 2;
  const cy = h / 2;
  const at = (a: number, k: number) => [cx + Math.cos(a) * cx * k, cy + Math.sin(a) * cy * k] as const;
  const step = (Math.PI * 2) / spikes;
  let d = '';
  for (let i = 0; i < spikes; i++) {
    const a = i * step - Math.PI / 2;
    const tip = at(a, 1 - r() * depth * jitter);
    const valley = at(a + step / 2, 1 - depth);
    const c1 = at(a + step * 0.2, 1 - depth * 0.9);
    const next = at(a + step, 1 - depth * jitter * 0.4);
    const c2 = at(a + step * 0.8, 1 - depth * 0.9);
    if (!i) d += `M${f(tip[0])} ${f(tip[1])}`;
    else d += `L${f(tip[0])} ${f(tip[1])}`;
    d += `Q${f(c1[0])} ${f(c1[1])} ${f(valley[0])} ${f(valley[1])}`;
    if (i < spikes - 1) d += `Q${f(c2[0])} ${f(c2[1])} ${f(next[0])} ${f(next[1])}`;
    else {
      const first = at(-Math.PI / 2, 1);
      d += `Q${f(c2[0])} ${f(c2[1])} ${f(first[0])} ${f(first[1])}`;
    }
  }
  return `${d}Z`;
}

/** Comic starburst with long, uneven points (bigger, ruder sibling of burstPath). */
export function kapowPath(w: number, h: number, points = 16, depth = 0.34, seed = 3) {
  const r = rng(seed);
  const cx = w / 2;
  const cy = h / 2;
  const step = (Math.PI * 2) / points;
  const pts: string[] = [];
  for (let i = 0; i < points; i++) {
    const a = i * step - Math.PI / 2;
    const k1 = 1 - r() * 0.16;
    const k2 = 1 - depth - r() * 0.08;
    pts.push(`${f(cx + Math.cos(a) * cx * k1)} ${f(cy + Math.sin(a) * cy * k1)}`);
    pts.push(`${f(cx + Math.cos(a + step / 2) * cx * k2)} ${f(cy + Math.sin(a + step / 2) * cy * k2)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Admission ticket: rectangle with a concave bite out of every corner. */
export function ticketPath(w: number, h: number, bite = 10) {
  const b = Math.min(bite, h / 3);
  return `M${b} 0H${f(w - b)}A${b} ${b} 0 0 0 ${f(w)} ${b}V${f(h - b)}A${b} ${b} 0 0 0 ${f(w - b)} ${f(h)}H${b}A${b} ${b} 0 0 0 0 ${f(h - b)}V${b}A${b} ${b} 0 0 0 ${b} 0Z`;
}

/**
 * Postage-stamp frame with a soft, even perforation, as in reference (3).png.
 * Each side holds a whole number of waves (crest to crest), so no side ends on half a wave,
 * and every corner is one round bump of radius `corner` that meets the crests tangentially.
 * `amp` is half the perforation depth (kept from v1 so existing callers keep their look);
 * `wave` is the target wavelength; the real one divides each side exactly.
 */
export function stampPath(w: number, h: number, amp = 12, wave = 60) {
  const depth = amp * 2;
  const c = Math.min(wave * 0.42, w / 6, h / 6);
  const side = (len: number) => {
    const n = Math.max(1, Math.round((len - 2 * c) / wave));
    return { n, s: (len - 2 * c) / n };
  };
  const top = side(w);
  const right = side(h);
  // One wave along a side: crest → trough → crest, a half-cosine in two cubics (tangent-continuous).
  const k = 0.3642;
  // pt maps (distance along the side, depth into the stamp) to x y for each side, clockwise.
  const run = (n: number, s: number, pt: (a: number, b: number) => string) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = c + i * s;
      const m = a + s / 2;
      const e = a + s;
      d += `C${pt(a + (s / 2) * k, 0)} ${pt(m - (s / 2) * k, depth)} ${pt(m, depth)}`;
      d += `C${pt(m + (s / 2) * k, depth)} ${pt(e - (s / 2) * k, 0)} ${pt(e, 0)}`;
    }
    return d;
  };
  const corner = (x: number, y: number) => `A${f(c)} ${f(c)} 0 0 1 ${f(x)} ${f(y)}`;
  let d = `M${f(c)} 0`;
  d += run(top.n, top.s, (a, b) => `${f(a)} ${f(b)}`);
  d += corner(w, c);
  d += run(right.n, right.s, (a, b) => `${f(w - b)} ${f(a)}`);
  d += corner(w - c, h);
  d += run(top.n, top.s, (a, b) => `${f(w - a)} ${f(h - b)}`);
  d += corner(0, h - c);
  d += run(right.n, right.s, (a, b) => `${f(b)} ${f(h - a)}`);
  d += corner(c, 0);
  return `${d}Z`;
}

/*
 * Edge builders. Each draws one continuous line along a strip of length `len`, with a whole
 * number of repeats of about `period`, starting and ending on the same phase, so the strip
 * never shows a seam, a hairline or half a shape at either end. `pt(a, b)` maps
 * (distance along, distance across) to "x y", which lets the same line run horizontally or vertically.
 */
type Pt = (a: number, b: number) => string;
export const ptH: Pt = (a, b) => `${f(a)} ${f(b)}`;
export const ptV: Pt = (a, b) => `${f(b)} ${f(a)}`;

export function fitRepeats(len: number, period: number) {
  const n = Math.max(1, Math.round(len / period));
  return { n, s: len / n };
}

/** Pinking-shear zigzag: valleys at `low`, points at `high`; starts and ends on a valley. */
export function zigzagLine(len: number, period: number, low: number, high: number, pt: Pt = ptH) {
  const { n, s } = fitRepeats(len, period);
  let d = `M${pt(0, low)}`;
  for (let i = 0; i < n; i++) d += `L${pt(i * s + s / 2, high)}L${pt((i + 1) * s, low)}`;
  return d;
}

/** Smooth wave around `mid`, crest (mid - amp) at both ends. */
export function waveLine(len: number, period: number, mid: number, amp: number, pt: Pt = ptH) {
  const { n, s } = fitRepeats(len, period);
  const k = 0.3642;
  const hi = mid - amp;
  const lo = mid + amp;
  let d = `M${pt(0, hi)}`;
  for (let i = 0; i < n; i++) {
    const a = i * s;
    const m = a + s / 2;
    const e = a + s;
    d += `C${pt(a + (s / 2) * k, hi)} ${pt(m - (s / 2) * k, lo)} ${pt(m, lo)}`;
    d += `C${pt(m + (s / 2) * k, lo)} ${pt(e - (s / 2) * k, hi)} ${pt(e, hi)}`;
  }
  return d;
}

/** Awning scallops: half-ellipses hanging from `base` down to `base + depth`, cusps at `base`. */
export function scallopLine(len: number, period: number, base: number, depth: number, pt: Pt = ptH) {
  const { n, s } = fitRepeats(len, period);
  const k = 0.5523;
  const r = s / 2;
  let d = `M${pt(0, base)}`;
  for (let i = 0; i < n; i++) {
    const a = i * s;
    const m = a + r;
    d += `C${pt(a, base + depth * k)} ${pt(m - r * k, base + depth)} ${pt(m, base + depth)}`;
    d += `C${pt(m + r * k, base + depth)} ${pt(a + s, base + depth * k)} ${pt(a + s, base)}`;
  }
  return d;
}

/** Hand-cut blob rectangle: straight-ish sides that wander by `wob` px. */
export function wonkyRect(w: number, h: number, wob = 6, seed = 5) {
  const r = rng(seed);
  const j = () => (r() - 0.5) * 2 * wob;
  const p = [
    [wob + j(), wob + j()],
    [w / 2, wob + j()],
    [w - wob + j(), wob + j()],
    [w - wob + j(), h / 2],
    [w - wob + j(), h - wob + j()],
    [w / 2, h - wob + j()],
    [wob + j(), h - wob + j()],
    [wob + j(), h / 2],
  ];
  return `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
}
