"""Silverpot type edition: fonts, snug type stacks, warped lettering. Swap the files in fonts/ to change the lettering."""
import os, re, math, random, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1123, 1587                       # A3 portrait at 96 dpi
M = 70; CWD = W - 2*M
RED, YEL, NAVY, CREAM = "#EC2027", "#F6DF2B", "#2E368F", "#FFFBE2"
FONT = dict(G="G.ttf", S="S.ttf", X="X.ttf", B="B.ttf", L="L.ttf")   # G big, S swing, X small caps, B reading, L Arabic
@functools.lru_cache(None)
def pf(f, s): return ImageFont.truetype(f"{HERE}/fonts/{FONT[f]}", s)
def adv(f, t, s): return pf(f, 400).getlength(t) * s / 400
BASE = {}
def calibrate():
    import weasyprint, subprocess, tempfile
    css = "".join(f"@font-face{{font-family:F{k};src:url(fonts/{v})}}" for k, v in FONT.items())
    h = "".join(f'<div style="position:absolute;left:{i*300+20}px;top:100px;font:200px/1 F{k}">{"ا" if k=="L" else "H"}</div>' for i, k in enumerate(FONT))
    d = tempfile.mkdtemp(); weasyprint.HTML(string=f"<style>@page{{size:1600px 500px;margin:0}}{css}body{{margin:0}}</style>{h}", base_url=HERE+"/").write_pdf(d+"/c.pdf")
    subprocess.run(["pdftoppm", "-r", "96", "-gray", "-png", d+"/c.pdf", d+"/c"]); a = np.asarray(Image.open([d+"/"+x for x in os.listdir(d) if x.endswith("png")][0]).convert("L")) < 128
    for i, k in enumerate(FONT):
        ys = np.where(a[:, i*300:(i+1)*300].any(1))[0]; im = Image.new("L", (400, 400)); ImageDraw.Draw(im).text((20, 200), "ا" if k == "L" else "H", font=pf(k, 200), fill=255, anchor="ls")
        off = np.where((np.asarray(im) > 128).any(1))[0].max() - 199
        BASE[k] = (ys.max() + 1 - off - 100) / 200
# ---------- type stacks ----------
# a placed run is [font, text, colour, size, x, baseline]
def G(t, c=None, k=1): return ("G", t, c, k)
def I(t, c=None, k=1): return ("S", t, c, k)
def Lh(s, *r, **k): return dict(size=s, runs=r, **k)          # line at a set size
def J(*r, w=None, **k): return dict(size=None, w=w, runs=r, **k)   # line stretched to the full measure
PAD = 700
def mask(runs):
    im = Image.new("L", (W + 2*PAD, 3*H)); d = ImageDraw.Draw(im)
    for f, t, c, s, x, b in runs: d.text((x + PAD, b + H), t, font=pf(f, round(s, 1)), fill=255, anchor="ls")
    return np.asarray(im) > 90
def prof(runs):
    m = mask(runs); any_ = m.any(0); top = np.where(any_, m.argmax(0), 10**6); bot = np.where(any_, m.shape[0] - 1 - m[::-1].argmax(0), -10**6)
    return top - H, bot - H, np.where(any_)[0]
def dil(p, g, f):
    q = p.copy()
    for i in range(1, g + 1): q[i:] = f(q[i:], p[:-i]); q[:-i] = f(q[:-i], p[i:])
    return q
def shift(runs, dx, dy): return [[f, t, c, s, x+dx, b+dy] for f, t, c, s, x, b in runs]
def mkline(l, x0, w, ink, align):
    if "drop" in l:                                   # big figure with a small stack beside it
        f, t, c, k = l["drop"]; ww = l.get("w") or w; g = l.get("g", 18); sw_ = ww * .75
        for _ in range(5):                            # settle the split so figure + stack fill the measure exactly
            sub = stack(l["sub"], 0, sw_, 0, l.get("sg", 10), ink, "left")[0]
            tp, bt, _x = prof(sub); y0, y1 = tp.min(), bt.max(); d = [[f, t, c or ink, 200, 0, 0]]; tp, bt, xs = prof(d)
            s = 200 * (y1 - y0) / (bt.max() - tp.min()); d = [[f, t, c or ink, s, 0, 0]]; tp, bt, xs = prof(d); dw2 = xs.max() - xs.min()
            tot = dw2 + g + sw_
            if abs(tot - ww) < 3: break
            sw_ *= (ww - g) / (tot - g)
        d = shift(d, PAD - xs.min(), y1 - bt.max())
        r = d + shift(sub, dw2 + g, 0); _, _, xs = prof(r); wd = xs.max() - xs.min(); ox = {"left": x0, "center": x0 + (w-wd)/2, "right": x0+w-wd}[l.get("al", align)]
        return shift(r, ox - (xs.min() - PAD), 0), 0
    tgt = l.get("w") or w; s = l["size"] or 100; sp = l.get("sp", .2)
    def lay(s):
        r = []; x = 0
        for i, (f, t, c, k) in enumerate(l["runs"]):
            if i: x += sp * s * .9
            r.append([f, t, c or ink, s*k, x, l.get("up", 0) * s if f == "S" else 0]); x += adv(f, t, s*k)
        return r
    r = lay(s); _, _, xs = prof(r)
    if not l["size"] or xs.max() - xs.min() > w: s = s * tgt / (xs.max() - xs.min()); r = lay(s); _, _, xs = prof(r)
    wd = xs.max() - xs.min(); al = l.get("al", align); ox = {"left": x0, "center": x0 + (w-wd)/2, "right": x0+w-wd}[al] + l.get("dx", 0)
    return shift(r, ox - (xs.min() - PAD), 0), s
def stack(lines, x0, w, y, gap, ink, align="center"):
    """Set lines one under another and pull each up until it is `gap` px from the ink above."""
    out = []; pb = None; last = None
    for l in lines:
        r, s = mkline(l, x0, w, ink, align); tp, bt, xs = prof(r); g = l.get("gap", gap)
        if pb is None: dy = y - tp.min()
        else:
            a = dil(pb, max(1, int(g*.7)), np.maximum); ok = (a > -10**5) & (tp < 10**5)
            dy = (a - tp)[ok].max() + g if ok.any() else pb.max() + g - tp.min()
            dy = max(dy, last + s * .5)               # never let a line slide too far into the one above
        r = shift(r, 0, dy); out += r; bt = np.where(bt > -10**5, bt + dy, bt); pb = bt if pb is None else np.maximum(pb, bt); last = max(x[5] for x in r)
    return out, pb.max()
def fitstack(lines, x0, w, y0, y1, gap, ink, align="center"):
    """Same, centred between y0 and y1."""
    r, b = stack(lines, x0, w, 0, gap, ink, align); return shift(r, 0, y0 + (y1 - y0 - b)/2), b
def esc(t): return t.replace("&", "&amp;")
def emit(runs, rot=0, cx=W/2, cy=H/2, op=1):
    o = "".join(f'<div class="r" style="font-family:F{f};font-size:{s:.2f}px;left:{x:.2f}px;top:{b-BASE[f]*s:.2f}px;color:{c}{";direction:rtl" if f=="L" else ""}">{esc(t)}</div>' for f, t, c, s, x, b in runs)
    return f'<div style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;transform:rotate({rot}deg);transform-origin:{cx}px {cy}px">{o}</div>' if rot else o
# ---------- lettering bent between two curves ----------
@functools.lru_cache(None)
def tt(f): t = TTFont(f"{HERE}/fonts/{FONT[f]}"); return t, t.getGlyphSet(), t.getBestCmap(), t["head"].unitsPerEm
def polys(f, text):
    t, gs, cm, u = tt(f); out = []
    for i, ch in enumerate(text):
        if ch == " ": continue
        ox = pf(f, 400).getlength(text[:i+1]) - pf(f, 400).getlength(ch); ox = ox * u / 400
        p = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(p); cur = []; pts = None
        def seg(fn, n):
            for k in range(1, n+1): cur.append(fn(k/n))
        for op, a in p.value:
            if op == "moveTo": cur = [a[0]]
            elif op == "lineTo":
                p0, p1 = cur[-1], a[0]; n = max(1, int(math.hypot(p1[0]-p0[0], p1[1]-p0[1]) / (u*.03))); seg(lambda k: (p0[0]+(p1[0]-p0[0])*k, p0[1]+(p1[1]-p0[1])*k), n)
            elif op == "qCurveTo":
                if a[-1] is None: q = list(a[:-1]); s0 = ((q[-1][0]+q[0][0])/2, (q[-1][1]+q[0][1])/2); cur = [s0]; a = tuple(q) + (s0,)
                for c, e in decomposeQuadraticSegment(a):
                    p0 = cur[-1]; seg(lambda k: tuple((1-k)**2*p0[j] + 2*k*(1-k)*c[j] + k*k*e[j] for j in (0, 1)), 8)
            elif op == "curveTo":
                p0 = cur[-1]; seg(lambda k: tuple((1-k)**3*p0[j] + 3*k*(1-k)**2*a[0][j] + 3*k*k*(1-k)*a[1][j] + k**3*a[2][j] for j in (0, 1)), 10)
            if op in ("closePath", "endPath"):
                p0, p1 = cur[-1], cur[0]; n = max(1, int(math.hypot(p1[0]-p0[0], p1[1]-p0[1]) / (u*.03))); seg(lambda k: (p0[0]+(p1[0]-p0[0])*k, p0[1]+(p1[1]-p0[1])*k), n); out.append([(x+ox, y) for x, y in cur])
    return out
def warp(f, text, x0, x1, top, bot, col):
    """Bend a word to fill the space between curves top(x) and bot(x)."""
    P = polys(f, text); xs = [x for p in P for x, _ in p]; ys = [y for p in P for _, y in p]; a, b, c, d = min(xs), max(xs), min(ys), max(ys); s = ""
    for p in P:
        q = []
        for x, y in p:
            X = x0 + (x-a)/(b-a)*(x1-x0); v = (y-c)/(d-c); q.append(f"{X:.1f},{bot(X)+(top(X)-bot(X))*v:.1f}")
        s += "M" + "L".join(q) + "Z"
    return f'<path d="{s}" fill="{col}"/>'
# ---------- small things ----------
def SV(x): return f'<svg style="position:absolute;left:0;top:0" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{x}</svg>'
def IMG(src, x, y, w, rot=0): return f'<img src="assets/{src}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)">'
def art(name, w, x=-6, dy=4):
    a, b = Image.open(f"{HERE}/assets/people-{name}.png").size; h = w*b/a; return IMG(f"people-{name}.png", x, H-h+dy, w)
def cap(x, y, w, t, c, al="left", s=19): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;font:{s}px/1.32 FX;letter-spacing:.045em;color:{c};text-align:{al}">{t}</div>'
def body(x, y, w, t, c, s=25, al="center"): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;font:{s}px/1.4 FB;color:{c};text-align:{al}">{t}</div>'
def scribble(x, y, w, h, c, seed=1, loops=6, sw=3):
    """One restless pen line, back and forth over a word, the way you'd cross it out."""
    R = random.Random(seed); pts = [(x-22, y+h*.55)]
    for i in range(1, loops*2+1):
        t = i/(loops*2); pts.append((x + w*t + (R.uniform(30, 80) if i % 2 else -R.uniform(30, 70)), y + h*(R.uniform(-.45, .15) if i % 2 else R.uniform(.85, 1.4))))
    pts.append((x+w+26, y+h*.3)); d = f"M{pts[0][0]:.0f},{pts[0][1]:.0f}"
    for i in range(1, len(pts)-1): mx, my = (pts[i][0]+pts[i+1][0])/2, (pts[i][1]+pts[i+1][1])/2; d += f"Q{pts[i][0]:.0f},{pts[i][1]:.0f} {mx:.0f},{my:.0f}"
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
