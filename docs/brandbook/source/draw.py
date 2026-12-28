"""Drawing tools for the mixed Silverpot book: everything below is built from the logo star, the name plate, the stamp edge, the tear edge and the lettering."""
import os, re, math, random
os.environ["DISPLAY_FONT"] = "G.ttf"
import numpy as np
import kit2
from kit2 import stack, emit, G, I, J, Lh, FONT, adv, polys, pf, shift, prof, scribble
from oldkit import *
from PIL import Image
import oldkit
adv_ = oldkit.adv
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = 1587, 1123
kit2.calibrate()
_n = [0]
def uid(): _n[0] += 1; return f"k{_n[0]}"
def clip(shape, inner): i = uid(); return f'<defs><clipPath id="{i}">{shape}</clipPath></defs><g clip-path="url(#{i})">{inner}</g>'
def rot(inner, a, cx, cy, s=1): return f'<g transform="translate({cx},{cy}) rotate({a}) scale({s}) translate({-cx},{-cy})">{inner}</g>'
def pic(src, x, y, w, h=None, folder="assets"):
    a, b = Image.open(f"{HERE}/{folder}/{src}").size; h = h or w*b/a; return f'<image href="{folder}/{src}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}"/>'
def man(name, w, x=-6, dy=5):
    a, b = Image.open(f"{HERE}/assets/people-{name}.png").size; h = w*b/a; return pic(f"people-{name}.png", x, H-h+dy, w, h)
# ---------- lettering as shapes ----------
def pts(run):
    f, t, c, s, x, b = run; u = kit2.tt(f)[3]; return [[(x+px*s/u, b-py*s/u) for px, py in p] for p in polys(f, t)]
def dpath(P): return "".join("M" + "L".join(f"{a:.1f},{b:.1f}" for a, b in p) + "Z" for p in P)
def ink(runs, fn=None, col=None, extra=""):
    """Type runs drawn as outlines; fn bends every point."""
    o = ""
    for r in runs:
        P = pts(r); P = [[fn(*q) for q in p] for p in P] if fn else P; o += f'<path d="{dpath(P)}" fill="{col or r[2]}" {extra}/>'
    return o
def outline(runs, w, c, fn=None): return ink(runs, fn, c, f'stroke="{c}" stroke-width="{w}" stroke-linejoin="round"')
def echo(d, bands, step, core=None, tr=""):
    """Retro echo lines: a shape repeated outward in flat bands. bands runs from the inside out."""
    o = "".join(f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="{2*step*(i+1):.1f}" stroke-linejoin="round" {tr}/>' for i, c in reversed(list(enumerate(bands))))
    return o + (f'<path d="{d}" fill="{core}" {tr}/>' if core else "")
def fit(lines, x, y, w, h, c, gap=12, al="center"):
    """A type stack scaled to sit inside a box."""
    r, b = stack(lines, 0, w, 0, gap, c, al)
    if b > h: k = h/b; r = [[f, t, cc, s*k, xx*k, bb*k] for f, t, cc, s, xx, bb in r]; b = h
    tp, bt, xs = prof(r); x0, x1 = xs.min()-kit2.PAD, xs.max()-kit2.PAD; tw = x1-x0
    ox = {"center": x+(w-tw)/2, "left": x, "right": x+w-tw}[al]-x0; return shift(r, ox, y+(h-b)/2)
def star_pts(cx, cy, r, a=0, inner=None):
    """Logo star outline as a path at any size, for echo and patterns."""
    k = r / ((STAR_B[2]-STAR_B[0])/2); return STAR_D, f'transform="translate({cx},{cy}) rotate({a}) scale({k}) translate({-(STAR_B[0]+STAR_B[2])/2},{-(STAR_B[1]+STAR_B[3])/2-10})"', k
def star_echo(cx, cy, r, bands, step, core, a=0): d, tr, k = star_pts(cx, cy, r, a); return echo(d, bands, step/k, core, tr)
# ---------- patterns ----------
def P_plates(x, y, w, h, cw, ch, r, cols, gapc, stars=None):
    """Name plates laid edge to edge: the bitten corners meet and make circles."""
    o = rect(x, y, w, h, gapc); 
    for j in range(-1, int(h/ch)+2):
        for i in range(-1, int(w/cw)+2):
            o += plaque(x+i*cw, y+j*ch, cw+.4, ch+.4, cols[(i+j) % len(cols)], r=r)
            if stars: o += star(x+i*cw, y+j*ch, r*1.25, stars)
    return clip(rect(x, y, w, h, "#000"), o)
def P_teeth(x, y, w, h, band, tooth, cols, amp=None):
    """Tear edges stacked in bands."""
    amp = amp or tooth*.55; n = math.ceil(w/tooth)+1; o = rect(x, y, w, h, cols[0])
    for i in range(1, math.ceil(h/band)+2): o += zig(x, x+n*tooth, y+(i-.6)*band, cols[i % len(cols)], y+h+5, n, amp)
    return clip(rect(x, y, w, h, "#000"), o)
def P_stars(x, y, w, h, s, cols, bg):
    o = rect(x, y, w, h, bg)
    for j in range(math.ceil(h/s)+1):
        for i in range(math.ceil(w/s)+2): o += star(x+(i-(.5 if j % 2 else 0))*s, y+j*s*.86, s*.62, cols[(i+2*j) % len(cols)])
    return clip(rect(x, y, w, h, "#000"), o)
def P_echo(x, y, w, h, cx, cy, r, step, cols, core):
    n = math.ceil(math.hypot(max(cx-x, x+w-cx), max(cy-y, y+h-cy))/step)+2; return clip(rect(x, y, w, h, "#000"), star_echo(cx, cy, r, [cols[i % len(cols)] for i in range(n)], step, core))
def P_name(x, y, w, h, bg, a, b, size=27, step=62):
    """The name frame, repeated inwards."""
    o = rect(x, y, w, h, bg); i = 0; m = 34
    while min(w, h) - 2*m > 120: 
        ww, hh = w-2*m, h-2*m; o += ring(x+m, y+m, ww, hh, min(ww, hh)*.18, ["SILVERPOT"], size, a if i % 2 == 0 else b, b if i % 2 == 0 else a, 2, max(2, int((2*ww+2*hh-1.4*min(ww, hh)*.18)/(adv_("SILVERPOT", size)+size*2.1))))[0]; m += step; i += 1
    return clip(rect(x, y, w, h, "#000"), o)
def stamp(x, y, w, h, c, inner="", pitch=30, amp=6): d = stamp_d(x, y, w, h, pitch, amp); return f'<path d="{d}" fill="{c}"/>' + (clip(f'<path d="{d}"/>', inner) if inner else "")
def seal_d(cx, cy, r, n=22, amp=.045):
    p = [(cx+r*(1+amp*math.cos(n*t))*math.cos(t), cy+r*(1+amp*math.cos(n*t))*math.sin(t)) for t in (2*math.pi*i/360 for i in range(360))]; return "M" + "L".join(f"{a:.1f},{b:.1f}" for a, b in p) + "Z"
def silhouette(src, x, y, w):
    im = Image.open(f"{HERE}/assets/{src}").getchannel("A"); k = w/im.width; a = np.asarray(im) > 150; cols = range(0, im.width, 14); T, B = [], []
    for c in cols:
        v = np.where(a[:, c])[0]
        if len(v): T.append((x+c*k, y+v.min()*k)); B.append((x+c*k, y+v.max()*k))
    P = sorted(T + B); L, U = [], []            # convex hull, so the echo lines stay clean
    for p in P:
        for S_, sg in ((L, 1), (U, -1)):
            while len(S_) > 1 and sg*((S_[-1][0]-S_[-2][0])*(p[1]-S_[-2][1]) - (S_[-1][1]-S_[-2][1])*(p[0]-S_[-2][0])) <= 0: S_.pop()
            S_.append(p)
    return "M" + "L".join(f"{p:.1f},{q:.1f}" for p, q in L + U[::-1]) + "Z"
def rays(cx, cy, angs, r, cols):
    o = ""
    for i in range(len(angs)-1):
        a, b = math.radians(angs[i]), math.radians(angs[i+1]); o += f'<path d="M{cx},{cy}L{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}L{cx+r*math.cos(b):.1f},{cy+r*math.sin(b):.1f}Z" fill="{cols[i % len(cols)]}"/>'
    return o
def rayword(cx, cy, a0, a1, r0, r1, runs, pad=.14, power=1.0):
    """Lettering that grows as it leaves the mouth."""
    P = [(r[2], p) for r in runs for p in pts(r)]; xs = [q[0] for _, p in P for q in p]; ys = [q[1] for _, p in P for q in p]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); o = {}
    for c, p in P:
        q = []
        for x, y in p:
            r = r0*((r1/r0)**((x-x0)/(x1-x0))); a = math.radians(a0+(a1-a0)*(pad+(1-2*pad)*(y-y0)/(y1-y0))); q.append((cx+r*math.cos(a), cy+r*math.sin(a)))
        o.setdefault(c, []).append(q)
    return "".join(f'<path d="{dpath(p)}" fill="{c}"/>' for c, p in o.items())
def warpd(f, text, x0, x1, top, bot):
    s = kit2.warp(f, text, x0, x1, top, bot, "#000"); return re.search(r' d="([^"]+)"', s).group(1)
def warpin(f, text, x0, x1, top, bot, col, line=None, lw=0):
    d = warpd(f, text, x0, x1, top, bot); return (f'<path d="{d}" fill="{line}" stroke="{line}" stroke-width="{lw}" stroke-linejoin="round"/>' if line else "") + f'<path d="{d}" fill="{col}"/>'
def T(x, y, w, txt, size, col, cls="FX", lh=1.32, al="left"):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;font:{size}px/{lh} {cls};color:{col};text-align:{al};{"letter-spacing:.045em;" if cls == "FX" else ""}">{txt}</div>'
