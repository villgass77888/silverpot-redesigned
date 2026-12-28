"""Silverpot Book: colours, fonts and drawing helpers. Change DISPLAY to swap the headline font everywhere."""
import os, re, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.svgLib.path import parse_path
HERE = os.path.dirname(os.path.abspath(__file__))
DISPLAY = os.environ.get("DISPLAY_FONT", "Caprasimo.ttf")      # any .ttf in fonts/
W, H = 1587, 1123                                              # A3 landscape at 96 dpi
RED, YEL, NAVY, CREAM = "#EC2027", "#F6DF2B", "#2E368F", "#FFFBE2"   # first three read from the logo file

# ---------- logo ----------
_raw = open(HERE + "/assets/silverpot-logo.svg").read()
_paths = re.findall(r'<path\s+(?:id="([^"]+)"\s+)?fill="([^"]+)"\s+d="([^"]+)"', _raw, re.S)
assert len(_paths) == 14, len(_paths)      # plate, 9 letters in 10 shapes, 3 stars
def _bounds(d):
    p = BoundsPen(None); parse_path(d, p); return p.bounds
_b = [_bounds(d) for _, _, d in _paths]
LB = (min(b[0] for b in _b), min(b[1] for b in _b), max(b[2] for b in _b), max(b[3] for b in _b))
LW, LH = LB[2] - LB[0], LB[3] - LB[1]
STARS = [(n, f, d) for n, f, d in _paths if n.startswith("star")]
STAR_D = [d for n, f, d in _paths if n == "star-yellow"][0]; STAR_B = _bounds(STAR_D)
PLAQUE_D = [d for n, f, d in _paths if n == "plaque"][0]

def logo(x, y, w, key=None, kw=26, mono=None, inner=None):
    """Real logo artwork. key = keyline colour for use on colour. mono/inner = one-colour version."""
    s = w / LW; o = f'<g transform="translate({x},{y}) scale({s}) translate({-LB[0]},{-LB[1]})">'
    if key:
        for n, f, d in _paths:
            if n.startswith("star") or n == "plaque":
                o += f'<path d="{d}" fill="{key}" stroke="{key}" stroke-width="{kw}" stroke-linejoin="round"/>'
    for n, f, d in _paths:
        c = f
        if mono: c = mono if (n.startswith("star") or n == "plaque") else inner
        if mono and n == "star-yellow":
            o += f'<path d="{d}" fill="{inner}" stroke="{inner}" stroke-width="16" stroke-linejoin="round"/>'
        o += f'<path d="{d}" fill="{c}"/>'
    return o + "</g>"

def star(cx, cy, size, fill, rot=0):
    b = STAR_B; w = b[2] - b[0]
    return f'<path transform="translate({cx},{cy}) rotate({rot}) scale({size/w}) translate({-(b[0]+b[2])/2},{-(b[1]+b[3])/2-10})" d="{STAR_D}" fill="{fill}"/>'

# ---------- shapes from the kit ----------
def stamp_d(x, y, w, h, pitch=34, amp=7):
    """Postage-stamp edge: even waves along each side, joined by a clean round corner."""
    c = pitch * .36; A = amp * 1.1; K = 14; p = []
    def side(ax, ay, dx, dy, L, ox, oy):
        n = max(1, round(L / pitch))
        for i in range(n * K + 1):
            t = i / (n * K); v = A * math.cos(2 * math.pi * n * t); p.append((ax + dx * L * t + ox * v, ay + dy * L * t + oy * v))
        ex, ey = ax + dx * L, ay + dy * L; r = c + A        # corner arc, centred c inside both edges
        cx, cy = ex - ox * c, ey - oy * c
        for i in range(1, 12):
            q = math.pi / 2 * i / 12; p.append((cx + r * (ox * math.cos(q) + dx * math.sin(q)), cy + r * (oy * math.cos(q) + dy * math.sin(q))))
    side(x+c, y, 1, 0, w-2*c, 0, -1); side(x+w, y+c, 0, 1, h-2*c, 1, 0)
    side(x+w-c, y+h, -1, 0, w-2*c, 0, 1); side(x, y+h-c, 0, -1, h-2*c, -1, 0)
    return "M" + "L".join(f"{a:.1f},{b:.1f}" for a, b in p) + "Z"
_cid = [0]
def panel(x, y, w, h, fill, img=None, iw=0, ix=0, iy=0, pitch=34, amp=7):
    """Stamp-edge panel. The people art is cropped at its left and bottom, so it bleeds into those edges."""
    d = stamp_d(x, y, w, h, pitch, amp); _cid[0] += 1; c = f"c{_cid[0]}"
    o = f'<path d="{d}" fill="{fill}"/>'
    if img:
        from PIL import Image
        a, b = Image.open(f"{HERE}/assets/{img}").size; ih = iw * b / a
        o = f'<defs><clipPath id="{c}"><path d="{d}"/></clipPath></defs>' + o
        o += f'<g clip-path="url(#{c})"><image href="assets/{img}" x="{x-amp+ix}" y="{y+h+amp-ih+iy}" width="{iw}" height="{ih}"/></g>'
    return o
def zig(x0, x1, y, fill, to, n=40, a=16):
    """Tear edge: fill runs from the teeth at y to the straight edge at `to`."""
    s = (x1 - x0) / n; p = [f"{x0},{to}", f"{x0},{y}"]
    for i in range(n): p += [f"{x0+s*(i+.5):.2f},{y+a}", f"{x0+s*(i+1):.2f},{y}"]
    return f'<polygon points="{" ".join(p)} {x1},{to}" fill="{fill}"/>'
def vzig(y0, y1, x, fill, to, n=30, a=16):
    s = (y1 - y0) / n; p = [f"{to},{y0}", f"{x},{y0}"]
    for i in range(n): p += [f"{x+a},{y0+s*(i+.5):.2f}", f"{x},{y0+s*(i+1):.2f}"]
    return f'<polygon points="{" ".join(p)} {to},{y1}" fill="{fill}"/>'
def plaque(x, y, w, h, fill, r=None, stroke=None, sw=3):
    r = r or h * .24
    d = f"M{x+r},{y}H{x+w-r}A{r},{r} 0 0 0 {x+w},{y+r}V{y+h-r}A{r},{r} 0 0 0 {x+w-r},{y+h}H{x+r}A{r},{r} 0 0 0 {x},{y+h-r}V{y+r}A{r},{r} 0 0 0 {x+r},{y}Z"
    return f'<path d="{d}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else "") + "/>"
def rect(x, y, w, h, fill, r=0, stroke=None, sw=3):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else "") + "/>"
def line(x0, y0, x1, y1, c, sw=3): return f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="{c}" stroke-width="{sw}"/>'

# ---------- lettering that runs round a frame ----------
_f = TTFont(f"{HERE}/fonts/{DISPLAY}"); _gs = _f.getGlyphSet(); _cm = _f.getBestCmap(); _u = _f["head"].unitsPerEm
def _cap():
    p = BoundsPen(_gs); _gs[_cm[ord("H")]].draw(p); return p.bounds[3]
CAP = _cap()
def _glyph(ch):
    n = _cm[ord(ch)]; p = SVGPathPen(_gs); _gs[n].draw(p); return p.getCommands(), _gs[n].width
def adv(txt, size, ls=0): return sum(_glyph(c)[1] * size / _u + ls for c in txt)
def run(txt, cx, y, size, fill, ls=0):
    """Straight outlined display text, centred on cx, baseline y."""
    x = cx - (adv(txt, size, ls) - ls) / 2; o = ""
    for c in txt:
        d, a = _glyph(c); o += f'<path transform="translate({x:.2f},{y}) scale({size/_u},{-size/_u})" d="{d}" fill="{fill}"/>'; x += a * size / _u + ls
    return o
def ring(x, y, w, h, r, words, size, fill, sfill, ls=4, reps=2):
    """Words and logo stars round a rounded frame, reading clockwise, first word centred at the top."""
    sg = size * .9; seq = []
    for _ in range(reps):
        for wd in words: seq += [("w", wd), ("s", None)]
    ln = lambda k, v: adv(v, size, ls) if k == "w" else sg
    a = math.pi / 2 * r; segs = [w - 2*r, a, h - 2*r, a, w - 2*r, a, h - 2*r, a]; P = sum(segs)
    gap = (P - sum(ln(*q) for q in seq)) / len(seq)
    def at(s):
        s = (s + (w - 2*r) / 2) % P
        pts = [((x+r, y), 0), ((x+w-r, y+r), -90), ((x+w, y+r), 90), ((x+w-r, y+h-r), 0), ((x+w-r, y+h), 180), ((x+r, y+h-r), 90), ((x, y+h-r), 270), ((x+r, y+r), 180)]
        for i, L in enumerate(segs):
            if s <= L:
                (px, py), g = pts[i]
                if i % 2 == 0:
                    t = math.radians(g); return px + s*math.cos(t), py + s*math.sin(t), g
                t = math.radians(g + s / r * 180 / math.pi); return px + r*math.cos(t), py + r*math.sin(t), math.degrees(t) + 90
            s -= L
        return x + r, y, 0
    s = -adv(words[0], size, ls) / 2; o = ""; k = size / _u
    for kind, v in seq:
        if kind == "w":
            for c in v:
                d, ad = _glyph(c); m = s + ad * k / 2; px, py, g = at(m)
                if c != " ": o += f'<path transform="translate({px:.2f},{py:.2f}) rotate({g:.2f}) scale({k},{-k}) translate({-ad/2},{-CAP/2})" d="{d}" fill="{fill}"/>'
                s += ad * k + ls
        else:
            px, py, g = at(s + sg / 2); o += star(px, py, sg, sfill, g); s += sg
        s += gap
    return o, gap

# ---------- page parts ----------
def T(x, y, w, txt, size, col=NAVY, cls="d", lh=None, al="left", ls=None, extra=""):
    if cls == "b": size = round(size * 1.1, 1)
    lh = lh or {"d": 1.0, "b": 1.42, "x": 1.25, "ar": 1.25}[cls]
    ls = ls if ls is not None else ("-0.012em" if cls == "d" else "0")
    if cls == "d":
        for ln in re.sub(r"<span.*?</span>|<(?!br).*?>", "", txt).split("<br>"):
            if adv(ln, size, -.012*size) > w: print("too wide:", ln, round(adv(ln, size, -.012*size)), ">", w)
    return f'<div class="t {cls}" style="left:{x}px;top:{y}px;width:{w}px;font-size:{size}px;line-height:{lh};color:{col};text-align:{al};letter-spacing:{ls};{extra}">{txt}</div>'
def S(inner): return f'<svg class="s" width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{inner}</svg>'
def IMG(src, x, y, w, extra=""): return f'<img src="assets/{src}" style="left:{x}px;top:{y}px;width:{w}px;{extra}">'
