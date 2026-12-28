"""The Silverpot Book. Usage: python3 build.py -> silverpot-book.html + .pdf (needs weasyprint, fonttools, pillow, numpy)"""
from draw import *
B = []
def page(sec, svg, fc=None, extra="", bg=CREAM, left=True):
    n = len(B)+1; h = S(svg)
    B.append(f'<section style="background:{bg}">{h}{extra}</section>')
sin = math.sin; pi = math.pi
def wv(k, A=26, x0=700, L=810, ph=0): return lambda x: k + A*sin(2*pi*(x-x0)/L + ph)

WHITE = "#FFFFFF"; L0, R0_, CW = 76, 1511, 1435
def words(ls, x, y, w, h, c, gap=12, al="center"): return ink(fit(ls, x, y, w, h, c, gap, al))
def torn(x, y, w, h, c, n=None, amp=15, key=None):
    n = n or round(w/30); s = w/n; p = f"M{x},{y}H{x+w}V{y+h}" + "".join(f"L{x+w-s*(i+.5):.1f},{y+h-amp}L{x+w-s*(i+1):.1f},{y+h}" for i in range(n)) + "Z"; return p, f'<path d="{p}" fill="{c}"' + (f' stroke="{key}" stroke-width="2.5" stroke-linejoin="round"' if key else "") + "/>"

# 1 COVER: dinner on the left, three words that lean on each other on the right
o = star_echo(442, 512, 196, [YEL, RED, YEL, RED], 50, YEL) + man("caterers", 770, x=-48, dy=8)
def lean(f, t, x0, x1, a, b, c):
    d = warpd(f, t, x0, x1, wv(a, 20, 850, 660), wv(b, 20, 850, 660)); st = f'stroke-width="28" stroke-linejoin="round"'
    return "".join(f'<path d="{d}" transform="translate({k*1.1:.1f},{2+k*1.7:.1f})" fill="{NAVY}" stroke="{NAVY}" {st} opacity=".028"/>' for k in range(13)) + f'<path d="{d}" fill="{NAVY}" stroke="{NAVY}" {st}/><path d="{d}" fill="{c}"/>'
o += lean("G", "THE", 890, 1450, 132, 326, RED) + lean("G", "BOOK", 876, 1464, 606, 938, RED) + lean("S", "Silverpot", 850, 1500, 306, 634, YEL)
page("", o, bg=WHITE)
# 2 NOBODY REMEMBERS THE TRAY. They remember the dinner. The tray fades, dinner doesn't.
o = rect(0, 0, W, H, YEL) + ink(fit([J(G("NOBODY"), I("remembers", RED), G("THE TRAY.", "#CFB61C"), sp=.2)], 56, 60, 1475, 120, NAVY))
o += ink(fit([J(G("THEY REMEMBER"))], 56, 222, 1475, 190, NAVY)) + ink(fit([J(I("the", RED))], 56, 566, 400, 150, RED, al="left")) + ink(fit([J(I("dinner.", RED))], 50, 676, 760, 300, RED, al="left"))
o += '<image href="boxart/art-chicken-cream.png" x="796" y="402" width="838" height="828"/>'
page("The whole idea", o, NAVY)
# 3 SINCE 1997: four flat numerals, one quiet line inside each
o = ""; pw = W/4
for i, (d, bg, c, w_, wc) in enumerate([("1", RED, CREAM, G("HOLDING"), CREAM), ("9", YEL, NAVY, G("DINNER"), NAVY), ("9", NAVY, YEL, G("TOGETHER"), YEL), ("7", CREAM, RED, G("SINCE"), RED)]):
    x = i*pw; P = pts(["G", d, "#000", 100, 0, 0]); a0 = min(p[0] for q in P for p in q); a1 = max(p[0] for q in P for p in q); b0 = min(p[1] for q in P for p in q); b1 = max(p[1] for q in P for p in q); M_ = 40
    dd = dpath([[(x+M_+(px-a0)/(a1-a0)*(pw-2*M_), 236+(py-b0)/(b1-b0)*812) for px, py in q] for q in P]); s_ = lambda c_, w: f'<path d="{dd}" fill="none" stroke="{c_}" stroke-width="{w}" stroke-linejoin="round"/>'
    o += rect(x, 0, pw+1, H, bg) + clip(f'<path d="{dd}"/>', f'<path d="{dd}" fill="{c}"/>' + s_(bg, 42) + s_(c, 31)) + ink(fit([J(w_)], x+M_, 100, pw-2*M_, 42, wc, al="left"))
page("Who we are", o)
# 4 MOTTO: the heavy half weighs the page down
sag = lambda k, d: (lambda x: k + d*(1-((x-W/2)/(W/2))**2))
n = 46; pt = [(W*i/(n*2), sag(420, 78)(W*i/(n*2)) + (16 if i % 2 else -16)) for i in range(n*2+1)]
o = rect(0, 0, W, H, CREAM) + f'<path d="M0,{H}L' + "L".join(f"{a:.1f},{b:.1f}" for a, b in pt) + f'L{W},{H}Z" fill="{NAVY}"/>'
o += warpin("G", "LIGHT", 60, 760, sag(70, -30), sag(330, 30), RED) + warpin("S", "metal.", 800, 1520, sag(60, -10), sag(380, 34), RED)
o += warpin("G", "HEAVY", 40, W-40, sag(455, 80), sag(760, 110), YEL) + warpin("G", "DUTY.", 40, W-40, sag(782, 112), sag(1010, 60), YEL)
page("Our motto", o)
# 5 VISION: with its eyes shut
r, b = stack([Lh(84, I("To be", CREAM)), J(G("THE TRAY")), J(I("every kitchen", CREAM), w=780), J(G("REACHES FOR")), J(I("without", CREAM), w=620), J(G("LOOKING."))], 690, 835, 172, 15, YEL)
lk = r[-1]; k = lk[3]/kit2.tt("G")[3]; o = rect(0, 0, W, H, RED) + ink(r); f, t, c, s, x, bl = lk
for i in (1, 2):
    px = [p for p in polys("G", "LOOKING.")]; 
    xa = x + (pf("G", 400).getlength(t[:i+1]) - pf("G", 400).getlength(t[i]))*s/400; wO = pf("G", 400).getlength("O")*s/400; P = pts([f, "O", c, s, xa, bl]); ys = [q[1] for p in P for q in p]; xs = [q[0] for p in P for q in p]; cx, cy, ry, rx = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2, (max(ys)-min(ys))/2, (max(xs)-min(xs))/2
    out = max(P, key=lambda p: max(q[0] for q in p)-min(q[0] for q in p)); o += f'<path d="{dpath([out])}" fill="{CREAM}"/><path d="M{cx-rx*.66:.1f},{cy-6:.1f}Q{cx:.1f},{cy+ry*.62:.1f} {cx+rx*.66:.1f},{cy-6:.1f}" fill="none" stroke="{NAVY}" stroke-width="13" stroke-linecap="round"/>'
    for a in (-.52, 0, .52): sx = cx+rx*a; sy = cy+ry*(.27-.34*a*a); o += line(sx, sy, sx+a*34, sy+27, NAVY, 11).replace("/>", ' stroke-linecap="round"/>')
print("vision", b)
page("Our vision", o + man("home", 800, x=-118, dy=8), CREAM, left=False)
# 6 FOUR THINGS at the table
o = ""; q4 = [(0, 0, RED, YEL, [J(G("THE LAST")), J(I("carton")), J(G("MATCHES")), J(I("the first."))]), (1, 0, YEL, NAVY, [J(I("Somebody")), J(G("PICKS UP")), J(I("the phone."))]), (0, 1, NAVY, CREAM, [J(I("Not checked?")), J(G("NOT")), J(G("PRINTED."))]), (1, 1, CREAM, RED, [J(I("The metal")), J(G("GOES ROUND")), J(I("again."))])]
for cx, cy, bg, c, ls in q4:
    x, y = cx*W/2, cy*H/2; o += rect(x, y, W/2+1, H/2+1, bg) + ink(fit(ls, x+(56 if cx == 0 else 271.5), y+(56 if cy == 0 else 96), 466, H/2-150, c, 11, "left" if cx == 0 else "right"))
R0 = 262; cx, cy = W/2, H/2; o += f'<circle cx="{cx}" cy="{cy}" r="{R0}" fill="{CREAM}"/><circle cx="{cx}" cy="{cy}" r="{R0-12}" fill="{RED}"/>' + ring(cx-218, cy-218, 436, 436, 217.9, ["FOUR THINGS", "WE’D ARGUE ABOUT", "AT DINNER"], 42, YEL, CREAM, 2, 1)[0]
o += pic("photo-platter.png", cx-178, cy-129, 356)
page("What we stand for", o)
# 7 PERSONALITY: he carries it
o = P_plates(0, 0, W, H, 198, 142, 40, [NAVY, "#29307F"], NAVY)
for a, b_, bg, c, an, x, y in [("QUICK,", "not in a hurry", YEL, NAVY, 2, 850, 588), ("PROUD,", "not loud", RED, CREAM, -2.4, 832, 428), ("FUNNY,", "not a comedian", CREAM, RED, 2, 716, 262), ("WARM,", "not gushing", YEL, NAVY, -2, 676, 96)]:
    w_ = 1528-x; h_ = 142; o += rot(rect(x+10, y+12, w_, h_, "#1B2060") + rect(x, y, w_, h_, bg) + ink(fit([J(G(a), I(b_), sp=.16)], x+34, y+20, w_-68, h_-40, c)), an, x+w_/2, y+h_/2)
o += ink(fit([J(I("If"), G("SILVERPOT"), sp=.2), J(I("walked in."))], 850, 800, 678, 260, CREAM, 14, "right")) + man("distributors", 850, dy=8)
page("What we’re like", o)
# 8 VOICE: steam off a hot tray
st_ = [J(I("Say it like"), w=780), J(G("YOU’RE HOLDING")), J(I("a really, really"), w=860), J(G("HOT TRAY."))]
r, b = stack(st_, 325, 930, 0, 18, YEL); print("steam", b); y1 = 70; k = 660/b
r = [[f, t, c, s*k, W/2+(x-W/2)*1, y1+bb*k] for f, t, c, s, x, bb in r] if k < 1 else shift(r, 0, y1+(660-b)/2)
if k < 1: r = fit(st_, 300, 56, 987, 664, YEL, 16)
steam = lambda x, y: (x + 17*sin((y-70)/118) , y + 15*sin((x-290)/150))
o = rect(0, 0, W, H, RED) + ink(r, steam) + pic("photo-83241.png", 330, 735, 930)
for i, (xx, dr) in enumerate([(66, 1), (178, 0), (1409, 0), (1521, 1)]):
    d = f"M{xx},{1010-dr*60}" + "".join(f"q{(-1)**j*52},{-62} 0,{-124}" for j in range(6+dr)); o += f'<path d="{d}" fill="none" stroke="{CREAM}" stroke-width="22" stroke-linecap="round"/>'
page("How we talk", o, CREAM)
# 9 NO / YES: a few words crossed out, one line left standing
o = plaque(250, 316, 1087, 490, YEL, r=98) + words([J(I("Need it by"), w=690), J(G("THURSDAY?")), J(I("Just ask."), w=600)], 370, 372, 847, 378, NAVY, 13); ex = ""
for row, y in ((("WORLD-CLASS", "SYNERGY", "SEAMLESS"), 150), (("LEVERAGE", "ONE-STOP SHOP", "KINDLY REVERT"), 926)):
    ws = [kit2.adv("X", t, 46) for t in row]; gap = (CW-sum(ws))/2; x = L0
    for k, (t, w_) in enumerate(zip(row, ws)):
        ex += f'<div style="position:absolute;left:{x:.1f}px;top:{y}px;white-space:nowrap;font:46px/1 FX;color:{NAVY}">{t}</div>'; n = 4+k % 2; s_ = (w_+44)/(2*n); d_ = f"M{x-22:.0f},{y+34}" + "".join(f"q{s_/2:.1f},{-46 if q % 2 == 0 else 46} {s_:.1f},{-6 if q % 2 == 0 else 5}" for q in range(2*n))
        o += f'<path d="{d_}" fill="none" stroke="{RED}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'; x += w_+gap
B.append(f'<section style="background:{WHITE}">{ex}{S(o)}</section>')
# 10 TONE: how loud
cx, cy = 258, 611; ag = [-66, -55, -41, -20, 14]; o = rect(0, 0, W, H, NAVY) + rays(cx, cy, ag, 2400, [CREAM, RED, YEL, RED])
o += rayword(cx, cy, ag[0], ag[1], 225, 610, [["G", "SAFETY: FACTS ONLY.", NAVY, 100, 0, 0]], .2) + rayword(cx, cy, ag[1], ag[2], 270, 770, [["S", "Late? Say so.", YEL, 100, 0, 0]], .16) + rayword(cx, cy, ag[2], ag[3], 440, 1010, [["G", "ONE JOKE.", NAVY, 100, 0, 0]], .14) + rayword(cx, cy, ag[3], ag[4], 520, 1290, [["S", "Billboard!", CREAM, 100, 0, 0]], .1)
o += ink(fit([J(G("SAME PERSON,")), J(I("different room."))], 850, 938, 680, 136, YEL, 10, "right")) + man("cloud-kitchens", 760, x=-6, dy=6)
page("", o)
# 11 ARABIC
o = P_plates(0, 0, W, H, 226.7, 160.4, 46, [RED, RED], YEL, NAVY); o += plaque(113.3, 80.2, W-226.7, H-160.4, YEL, r=84)
r, b = stack([Lh(410, ("L", "معدن خفيف.", RED, 1)), Lh(470, ("L", "أداء ثقيل.", NAVY, 1))], 170, 1247, 0, 14, RED); r = shift(r, 0, (H-b)/2)
page("", o, extra=emit(r))
# 12 STICKERS: same stickers, room to breathe
def sk(kind, x, y, w, h, c, a, lines, tc, pad=.13):
    cx, cy = x+w/2, y+h/2; d = {"s": lambda: stamp_d(x, y, w, h, 29, 6), "o": lambda: f"M{x},{cy}A{w/2},{h/2} 0 1 1 {x+w},{cy}A{w/2},{h/2} 0 1 1 {x},{cy}Z", "z": lambda: seal_d(cx, cy, w/2), "p": lambda: re.search(r'd="([^"]+)"', plaque(x, y, w, h, c)).group(1)}[kind]()
    return rot(f'<path d="{d}" fill="{c}"/>' + words(lines, x+pad*w, y+pad*h*1.15, w*(1-2*pad), h*(1-2.3*pad), tc, 9), a, cx, cy)
o = "".join(sk(*z) for z in [("s", 84, 150, 432, 350, RED, -3, [J(G("NOT")), J(G("TRASH.")), J(I("Pre-recycled."))], CREAM, .11), ("p", 584, 190, 420, 270, YEL, 2, [J(G("LIDS ON.")), J(I("Drama off."))], NAVY, .13), ("z", 1092, 140, 380, 380, NAVY, 7, [J(I("Keep it")), J(G("COVERED"))], YEL, .13),
    ("o", 104, 612, 390, 390, YEL, -5, [J(I("Takes the")), J(G("HEAT.")), J(I("Doesn’t take")), J(G("IT PERSONALLY."))], NAVY, .16), ("s", 574, 632, 440, 350, NAVY, 2.5, [J(I("Made for")), J(G("SHARING.")), J(I("Also for")), J(G("NOT SHARING."))], CREAM, .12), ("p", 1072, 668, 430, 278, RED, -3, [J(I("Dinner travels.")), J(G("WE PRESS")), J(I("its luggage."))], CREAM, .12)])
page("", f'<g transform="translate(0,-14)">{rot(o, 0, W/2, 576, 1.045)}</g>', bg=WHITE)
# 13 TASTE: a table of things we like
o = rect(0, 0, W, H, CREAM); g = 16
def cell(x, y, w, h, inner): return clip(rect(x, y, w, h, "#000"), inner)
o += cell(g, g, 500, 700, rect(g, g, 500, 700, YEL) + pic("people-distributors.png", g-330, g-470, 1230)) 
o += P_echo(532, g, 420, 342, 742, 196, 52, 30, [YEL, RED, CREAM, NAVY], RED)
o += cell(968, g, 603, 342, rect(968, g, 603, 342, RED) + pic("photo-platter2.png", 880, -20, 860))
r = fit([J(I("We")), J(G("LIKE"))], 556, 400, 372, 290, YEL, 10); o += rect(532, 374, 420, 342, NAVY) + ink(r)
o += cell(968, 374, 603, 500, rect(968, 374, 603, 500, YEL) + pic("people-bakeries.png", 968-560, 374-560, 1190))
o += P_teeth(g, 732, 340, 375, 50, 42.5, [RED, YEL, NAVY, CREAM]) + cell(372, 732, 580, 375, rect(372, 732, 580, 375, RED) + pic("people-caterers.png", 372-330, 732-10, 940))
o += "".join(rect(x-1, y-1, w+2, h+2, "none", 0, CREAM, 4) for x, y, w, h in ((532, g, 420, 342), (g, 732, 340, 375)))
o += rect(968, 890, 603, 170, RED) + zig(968, 1571, 1040, CREAM, 1110, 20, 16) + ink(fit([J(I("the"), G("RRRIP"), I("of foil"))], 1000, 912, 539, 108, CREAM))
page("", o)
# 14 LOGO, loud: far too big, on purpose
page("The logo", rect(0, 0, W, H, RED) + logo(-128, -52, 1843, CREAM, 17))
# 15 LOGO, exact
o = rect(0, 0, W, H, CREAM); lw = 700; k = lw/LW; lh = LH*k; lx, ly, n = 170, 190, 43.75*k
o += "".join(line(0, y, 1040, y, NAVY, 1.5) for y in (ly, ly+lh)) + "".join(line(x, 0, x, H, NAVY, 1.5) for x in (lx, lx+lw)) + rect(lx-n, ly-n, lw+2*n, lh+2*n, "none", 0, RED, 2.5) + "".join(rect(x, y, n, n, YEL) for x in (lx-n, lx+lw) for y in (ly-n, ly+lh)) + logo(lx, ly, lw)
o += ink(fit([J(G("GIVE IT AIR."))], lx+20, 842, lw-40, 92, NAVY, al="left"))
for i, (bg, kk) in enumerate([(RED, CREAM), (YEL, CREAM), (NAVY, CREAM), ("#FFFFFF", None)]): o += rect(1040, i*H/4, W-1040, H/4+1, bg) + logo(1040+(W-1040-260)/2, i*H/4+(H/4-LH*260/LW)/2, 260, kk)
page("The logo", o, None, T(lx+20, 956, 660, "One bite of the plate’s corner, all the way round.<br>On colour it wears a cream outline.", 19, RED))
# 16 WRONG LOGOS: say it plainly
o = rect(0, 0, W, H, YEL) + ink(fit([J(G("DON’T"), I("change the logo.", RED), sp=.22)], 56, 70, W-112, 210, NAVY))
L1 = lambda x, y: f'<g transform="translate({x+22},{y+52}) scale(1.24,.62)">' + logo(0, 0, 232) + "</g>"; L2 = lambda x, y: rot(logo(x+58, y, 218), -30, x+167, y+77)
L3 = lambda x, y: f'<g opacity=".38" transform="translate(20,20)">' + logo(x+50, y, 226, mono="#777", inner="#777") + "</g>" + logo(x+50, y, 226); L4 = lambda x, y: logo(x+50, y, 230, mono="#1BA39C", inner="#FF8A3D")
for i, (fn, t) in enumerate([(L1, "STRETCH IT"), (L2, "TILT IT"), (L3, "ADD A SHADOW"), (L4, "CHANGE COLOURS")]):
    cw = 351; x = 56 + i*374.7; y = 372; cx, cy = x+cw/2, y+440
    o += rect(x, y, cw, 440, "#FFFFFF", 26) + fn(x+6, y+126) + f'<circle cx="{cx}" cy="{cy}" r="58" fill="{RED}" stroke="{YEL}" stroke-width="12"/><path d="M{cx-22},{cy-22}l44,44M{cx+22},{cy-22}l-44,44" stroke="{CREAM}" stroke-width="15" stroke-linecap="round"/>'
    o += ink(fit([J(I("Don’t", RED))], x, y+528, cw, 62, NAVY)) + ink(fit([J(G(t))], x+2, y+606, cw-4, 32, NAVY))
page("", o, NAVY)
# 17 COLOUR: torn in layers
o = rect(0, 0, W, H, RED); lay = [(RED, 0, YEL, "HEAT", "Red", "#EC2027", "236 32 39"), (YEL, 372, NAVY, "FOIL", "Yellow", "#F6DF2B", "246 223 43"), (NAVY, 672, CREAM, "POT", "Blue", "#2E368F", "46 54 143"), (CREAM, 918, RED, "TRAY", "Paper", "#FFFBE2", "255 251 226")]; ends = [372, 672, 918, 1123]; ex = ""
for (c, y, t, a, b_, hx, rg), e in zip(lay, ends):
    if y: nt = 34; o += zig(-20, W+20, y-14, c, H, nt, -26).replace("points", "points")
    hh = e-y; o += ink(fit([J(G(a), I(b_), sp=.14)], 56, y+34, 1120, hh-(92 if e < H else 70), t, al="left")); ex += T(W-356, y+hh/2-24, 300, f"{hx}<br>{rg}", 19, t if c != CREAM else NAVY, al="right")
page("", o, extra=ex)
# 18 TYPE: eye chart
o = ""; rows = [(300, "G", "B", RED), (206, "S", "ig", NAVY), (150, "G", "WORDS", NAVY), (104, "S", "swing about.", RED), (74, "G", "BIGGER WORDS STAND.", NAVY), (44, "S", "Small ones do as they’re told.", NAVY), (24, "X", "TINY ONES STRETCH OUT.", NAVY)]; y = 46
for i, (sz, f, t, c) in enumerate(rows):
    h_ = [262, 168, 108, 98, 54, 44, 20][i]; r = fit([dict(size=sz, runs=[(f, t, c, 1)])], W/2-500, y, 1000, h_, c); o += ink(r); o += line(W/2-520, y+h_+17, W/2+520, y+h_+17, NAVY if i != 4 else RED, 2 if i != 4 else 7); y += h_ + 34
print("chart", y)
tooth = lambda x0, x1, c: f'<path d="M{x0},0' + "".join(f"L{x1+(20 if x1 > x0 else -20)},{(k+.5)*H/24:.1f}L{x1},{(k+1)*H/24:.1f}" if k else f"H{x1}L{x1+(20 if x1 > x0 else -20)},{.5*H/24:.1f}L{x1},{H/24:.1f}" for k in range(24)) + f'H{x0}Z" fill="{c}"/>'
o += tooth(0, 104, RED) + tooth(W, W-104, RED)
page("", o, extra=T(W/2-520, 1066, 1040, "Gasoek One &nbsp; Shrikhand &nbsp; Archivo Expanded", 14, RED, al="center"), bg=WHITE)
# 19 PATTERN: four calm sheets
def sheet(x, w, h, c, inner, key=None): d, s_ = torn(x, 330, w, h, c, 11, 16, key); return s_ + clip(f'<path d="{d}"/>', inner)
pw = 330; xs = [L0+i*368.3 for i in range(4)]; o = words([J(I("Wrap it", RED), G("IN US."), sp=.2)], L0, 76, 820, 170, NAVY, al="left"); yy = 330
o += sheet(xs[0], pw, 700, YEL, "".join(star(xs[0]+82.5*(i+(.5 if j % 2 else 0)), yy+44+j*76, 38, WHITE if (i+j) % 3 else RED) for j in range(9) for i in range(5)))
o += sheet(xs[1], pw, 700, RED, "".join(plaque(xs[1]+15+(i-(.5 if j % 2 else 0))*157, yy+20+j*94, 142, 78, "none", r=20, stroke=CREAM, sw=3.5) for j in range(7) for i in range(4)))
o += sheet(xs[2], pw, 700, NAVY, "".join(ink([["G", "SILVERPOT", CREAM, 33, xs[2]-60-(j % 2)*128+i*256, yy+56+j*63]]) + star(xs[2]-60-(j % 2)*128+i*256-24, yy+44+j*63, 24, YEL) for j in range(10) for i in range(3)))
o += sheet(xs[3], pw, 700, CREAM, "".join(f'<path d="M{xs[3]},{yy+48+j*70}' + "l15,-15l15,15"*11 + f'" fill="none" stroke="{[RED, NAVY][j % 2]}" stroke-width="6"/>' for j in range(9)), NAVY)
page("", o, bg=WHITE)
# 20 PEOPLE: a sheet of stamps
o = rect(0, 0, W, H, RED); sw, sh_ = 500, 520; pp = [("restaurants", YEL, NAVY, "Dine-in"), ("cloud-kitchens", NAVY, YEL, "Delivery"), ("caterers", CREAM, RED, "Weddings"), ("bakeries", CREAM, NAVY, "Kunafa"), ("hotels", YEL, RED, "Room service"), ("home", NAVY, CREAM, "Grandma")]
for i, (f, bg, c, t) in enumerate(pp):
    x = 30 + (i % 3)*513; y = 28 + (i//3)*537; a, b_ = Image.open(f"{HERE}/assets/people-{f}.png").size; iw = 412; ih = iw*b_/a; o += stamp(x+4, y+4, 492, 516, CREAM, "", 29, 6.4) + clip(rect(x+28, y+28, 444, 468, "#000"), rect(x+28, y+28, 444, 468, bg) + (ink(fit([J(I(t))], x+48, y+38, 404, 74, c))) + pic(f"people-{f}.png", x+25, y+498-ih*.93, iw*.93, ih*.93))
page("", o)
# 21 PHOTO: like jewellery, three rings only
x, y, w_ = 383, 330, 820; d = silhouette("photo-83241.png", x, y, w_); o = echo(d, [WHITE, YEL, WHITE, RED, WHITE, NAVY], 27) + pic("photo-83241.png", x, y, w_)
r1 = fit([J(G("SHOOT IT"), I("like"))], 56, 50, 780, 130, NAVY, al="left"); r2 = fit([J(G("JEWELLERY."))], 700, 930, 831, 150, NAVY, al="right")
o += "".join(outline(r, 48, WHITE) + ink(r) for r in (r1, r2))
page("", o, bg=WHITE)
# 22 POSTERS on a wall
o = rect(0, 0, W, H, RED); ph, pw_ = 900, 470; ys = 111; xs = [44, 558.5, 1073]
x = xs[0]; o += clip(rect(x, ys, pw_, ph, "#000"), P_echo(x, ys, pw_, ph, x+pw_/2, ys+600, 90, 44, [YEL, CREAM], RED) + rot(pic("photo-8325.png", x+10, ys+470, 450), -8, x+235, ys+600)) + ink(fit([J(G("STILL")), J(I("warm."))], x+36, ys+34, pw_-72, 330, NAVY, 10))
x = xs[1]; o += clip(rect(x, ys, pw_, ph, "#000"), rect(x, ys, pw_, ph, NAVY) + pic("people-restaurants.png", x-3, ys+ph-448, 474) ) + ink(fit([J(I("Takeaway that")), J(G("TRAVELS")), J(I("like")), J(G("DINE-IN."))], x+34, ys+34, pw_-68, 330, YEL, 9))
x = xs[2]; o += clip(rect(x, ys, pw_, ph, "#000"), rect(x, ys, pw_, ph, CREAM)); lt = "LIDS"; yy = ys+26
for i, ch in enumerate(lt): o += warpin("G", ch, x+26, x+pw_-26, lambda q, v=yy: v, lambda q, v=yy: v+[128, 128, 168, 210][i], [RED, NAVY, RED, NAVY][i]); yy += [128, 128, 168, 210][i]+12
o += ink(fit([J(I("on, please."))], x+26, yy+16, pw_-52, 120, RED))
page("Out in the world", o, CREAM)
# 23 LIDS
o = rect(0, 0, W, H, YEL); ld = [("ME", lambda x, y, w, h: P_plates(x, y, w, h, 150, 110, 30, [RED, NAVY], CREAM), CREAM, NAVY, [J(G("OPEN ME.")), J(I("I’ve been patient."))]), ("C", lambda x, y, w, h: P_teeth(x, y, w, h, 46, 40, [NAVY, YEL, NAVY, CREAM]), RED, CREAM, [J(I("Crunch is")), J(G("A FOOD GROUP."))]), ("R", lambda x, y, w, h: P_echo(x, y, w, h, x+w/2, y+h/2, 60, 30, [CREAM, RED], CREAM), NAVY, YEL, [J(G("RICE HERE.")), J(I("Curry there."))]), ("S", lambda x, y, w, h: P_stars(x, y, w, h, 82, [YEL, RED, CREAM], NAVY), YEL, RED, [J(I("You’re")), J(G("WELCOME."))])]
for i, (_, pat, pc, tc, ls) in enumerate(ld):
    x = 70 + (i % 2)*740; y = 56 + (i//2)*516; w_, h_ = 706, 480; sh = lambda c: rect(x, y, w_, h_, c, 70); o += rect(x+12, y+14, w_, h_, "#C9B31C", 70) + clip(sh("#000"), pat(x, y, w_, h_)) + rect(x+10, y+10, w_-20, h_-20, "none", 60, CREAM, 20) + plaque(x+99, y+116, w_-198, h_-232, [NAVY, NAVY, CREAM, NAVY][i], r=52) + plaque(x+113, y+130, w_-226, h_-260, pc, r=50) + ink(fit(ls, x+173, y+160, w_-346, h_-320, tc, 10))
page("", o)
# 24 FOIL BOXES: Shubh's own foil box, in three lengths and three brand colours
import foilbox as fb
o = rect(0, 0, W, H, WHITE) + ink(fit([J(G("LONG,"), I("longer,", RED), G("LONGEST."), sp=.2)], 56, 46, 1475, 122, NAVY, al="left"), lambda x, y: (x, y+8*sin((x-56)/190)))
bk = .632; bw, bh = fb.PW*bk, fb.PH*bk
for i, p in enumerate(fb.Q):
    y = 212 + i*292; g = lambda s, x, yy, k=bk: f'<g transform="translate({x:.1f},{yy:.1f}) scale({k:.4f})">{s}</g>'
    o += clip(rect(56, y, bw, 2*bh, "#000"), g(fb.top(p), 56, y) + g(fb.front(p), 56, y+bh)) + g(fb.end(p), 56+bw+10, y, 2*bk)
    tx = 56+bw+10+2*bh+10; tw = 1531-tx; n, k = p["art"][0], [.176, .176, .186][i]
    o += clip(rect(tx, y, tw, 2*bh, "#000"), rect(tx, y, tw, 2*bh, p["field"]) + f'<image href="boxart/{n}" x="{tx+[6, 5, -6][i]}" y="{y-[57, 57, 74][i]}" width="{2040*k:.1f}" height="{2016*k:.1f}"/>')
page("", o, bg=WHITE)
# 25 THE FAMILY, out of the flat file
def shot(f, x, y, w, h, x0, y0, sw):
    a_, b_ = Image.open(f"{HERE}/scenes/{f}").size; k = w/sw; return clip(rect(x, y, w, h, "#000"), f'<image href="scenes/{f}" x="{x-x0*k:.1f}" y="{y-y0*k:.1f}" width="{a_*k:.1f}" height="{b_*k:.1f}"/>')
o = shot("page-studio.jpg", 0, 380, W, H-380, 0, 96, 2752) + zig(0, W, 402, RED, 0, 40, 22)
o += warpin("S", "Same foil", 60, 640, lambda x: 78+10*sin(x/150), lambda x: 318+10*sin(x/150), YEL) + warpin("G", "MORE OF IT.", 690, 1530, lambda x: 70+22*sin((x-690)/267), lambda x: 330-22*sin((x-690)/267), CREAM)
page("", o, None, T(56, 1080, 700, "Mockups on AI-made scenes, not photographs.", 13, NAVY), bg=RED)
# 26 IN USE
o = rect(0, 0, W, H, YEL) + shot("page-big.jpg", 40, 424, 880, 659, 110, 50, 2110) + shot("page-fish.jpg", 944, 40, 603, 440, 40, 60, 2130) + shot("page-home.jpg", 944, 504, 603, 579, 130, 0, 1866) + fb.seal(fb.Q[2], 858, 1026, 62) + fb.seal(fb.Q[1], 1004, 424, 52) + fb.seal(fb.Q[0], 1004, 1026, 52)
o += warpin("G", "OUT OF THE", 48, 912, lambda x: 48, lambda x: 158+14*sin((x-48)/137), NAVY) + warpin("S", "drawer", 44, 560, lambda x: 186+14*sin((x-48)/137), lambda x: 396, RED) + star(625, 294, 92, NAVY) + warpin("G", "AND ON.", 688, 912, lambda x: 204, lambda x: 384, NAVY)
page("", o, None, T(40, 1092, 880, "Mockups on AI-made scenes, not photographs.", 13, NAVY), bg=YEL)
# 27 DESK
o = P_plates(0, 0, W, H, 226.7, 160.4, 46, [RED, "#D3171E"], RED)
lett = rect(0, 16, 620, 844, "#FFFFFF") + zig(0, 620, 34, RED, 0, 26, 11) + logo(54, 84, 150) + ink(fit([J(I("Hello Chef,"))], 54, 262, 330, 70, NAVY, al="left")) + ink(fit([J(I("Your name"))], 54, 690, 220, 50, RED, al="left"))
ltx = T(0, 0, 0, "", 10, NAVY)
o += rot(f'<g transform="translate(906,130)">{rect(12, 14, 620, 860, "#8E1318")}{lett}</g>', 4, 1216, 560)
for f, x, y, a in (("card-back.png", 492, 322, 7), ("card-front-clean.png", 82, 190, -7)):
    im = Image.open(f"{HERE}/cards/{f}"); hh_ = 400*im.height/im.width; o += rot(rect(x+10, y+12, 400, hh_, "#8E1318") + pic(f, x, y, 400, hh_, "cards"), a, x+200, y+hh_/2)
let = f'<div style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;transform:rotate(4deg);transform-origin:1216px 560px">' + T(960, 486, 500, "The samples are in this box. Fill them, stack them, drop one if you like.<br><br>Then call me and tell me what you think.", 23, NAVY, "FB", 1.5) + T(960, 906, 500, "silverpot.org", 15, NAVY) + "</div>"
page("", o, extra=let)
# 28 ROUND AGAIN: three rings
import oldkit
cx, cy = W/2, H/2; o = ""; wd = ["USE ONCE", "RECYCLE FOREVER"]; un = sum(oldkit.adv(w_, 1) for w_ in wd) + 1.8 + 1.5
for m, a, b_, tg in [(262, RED, YEL, 66), (360, NAVY, RED, 78), (470, RED, YEL, 92)]:
    ww, hh_ = 2*m+220, 2*m; per = 2*220 + 2*pi*m; reps = max(1, round(per/(un*tg))); o += ring(cx-ww/2, cy-hh_/2, ww, hh_, hh_/2-.1, wd, per/(un*reps)*.95, a, b_, 0, reps)[0]
page("", o + pic("photo-platter.png", cx-250, cy-181, 500), bg=WHITE)
# 29 BACK
o = rect(0, 0, W, H, RED)
for f, t, a, b_, c in (("G", "RIGHT.", 70, 380, CREAM), ("S", "Back to", 410, 650, YEL), ("G", "LUNCH.", 690, 1000, CREAM)): o += warpin(f, t, 250, W-250, wv(a, 24, 250, W-500), wv(b_, 24, 250, W-500), c, NAVY, 36)
o += plaque(W/2-170, 1046, 340, 54, NAVY, r=15)
page("", o, extra=T(0, 1061, W, "silverpot.org", 19, YEL, al="center"), bg=WHITE)
# ---------- write ----------
import weasyprint, sys
css = "".join(f"@font-face{{font-family:F{k};src:url(fonts/{v})}}" for k, v in dict(FONT, N="N.ttf").items()) + f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0}}section{{position:relative;width:{W}px;height:{H}px;overflow:hidden;break-after:page}}section:last-child{{break-after:auto}}.r{{position:absolute;white-space:nowrap;line-height:1}}.s{{position:absolute;left:0;top:0}}"
doc = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Silverpot Book</title><style>{css}</style></head><body>' + "".join(B) + "</body></html>"
os.chdir(HERE); open("silverpot-book.html", "w").write(doc); weasyprint.HTML(string=doc, base_url=HERE+"/").write_pdf("silverpot-book.pdf"); print(len(B), "pages")
