"""Dress the boxes in Shubh's own brand-kit scenes with the new pack art: corner-pinned art, the scene's own light, paper grain, a real flap shadow."""
import cv2, numpy as np, sys
from concurrent.futures import ProcessPoolExecutor
rng = np.random.default_rng(3); lin = lambda a: (a/255.)**2.2; srgb = lambda a: np.clip(a, 0, 1)**(1/2.2)*255
Y, N, R = (43, 223, 246), (143, 54, 46), (39, 32, 236)       # BGR brand inks
def art(n): return cv2.imread(f"packs/{n}.png")[:, :, :3]
def grain(h, w, s=1.0):
    g = rng.normal(0, 1, (h, w)); a = cv2.GaussianBlur(g, (0, 0), 1.1); b = cv2.GaussianBlur(g, (0, 0), 3.2, sigmaY=1.2); c = cv2.GaussianBlur(rng.normal(0, 1, (h, w)), (0, 0), 16); return s*(.022*a/a.std() + .014*b/b.std() + .012*c/c.std())
def poly(shape, pts): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(np.array(pts)*16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m
def face(im, src, name, quad, bases, gain=1.0, cut=None, teeth=None, inset=2, off=None, keep=None, hi=1.3, spec=0.0, warm=(.86, .915, 1.0), smooth=0):
    """quad: TL TR BR BL on the scene. bases: the scene's own print colours used to read its light. cut: art rows used. off: polygons in front."""
    H, W = im.shape[:2]; A = art(name); 
    if cut: A = A[int(cut[0]*A.shape[0]):int(cut[1]*A.shape[0])]
    ah, aw = A.shape[:2]; AL = lin(A.astype(np.float32))
    if teeth:                                    # the flap is a second sheet: it drops a small shadow
        k = teeth*ah; lip = np.zeros((ah, aw), np.float32); top = A[4, 4].astype(int); d = np.abs(A.astype(int)-top).sum(2) < 60; lip[:int(k*1.06)] = d[:int(k*1.06)]; lip[:int(k*.7)] = 1
        sh = cv2.GaussianBlur(np.roll(lip, int(ah*.022), 0), (0, 0), ah*.016); AL *= (1-.42*np.clip(sh-lip, 0, 1))[..., None]; e = np.clip(lip-np.roll(lip, -2, 0), 0, 1); AL += (cv2.GaussianBlur(e, (0, 0), 1.2)*.10)[..., None]
    AL *= (1+grain(ah, aw))[..., None]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [aw, 0], [aw, ah], [0, ah]]), np.float32(quad)*2+.5); w = cv2.resize(cv2.warpPerspective(AL.astype(np.float32), M, (W*2, H*2), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), (W, H), interpolation=cv2.INTER_AREA)
    m = poly((H, W), quad); 
    for p in off or []: m[poly((H, W), p) > 90] = 0
    # read the light: only pixels that still show plain print count, the gaps are filled from around them
    px = im.astype(np.float32); L = lin(px); num = np.zeros((H, W), np.float32); den = np.zeros((H, W), np.float32); inner = cv2.erode(m, np.ones((7, 7)))
    for b in bases:
        b = np.float32(b); u = b/np.linalg.norm(b); nrm = np.linalg.norm(px, axis=2)+1e-3; cosv = (px@u)/nrm; ok = (cosv > .972) & (inner > 200) & (nrm > .28*np.linalg.norm(b)) & (nrm < 1.7*np.linalg.norm(b)); ok = cv2.erode(ok.astype(np.uint8), np.ones((5, 5))).astype(np.float32); r = (L@np.float32([.1, .5, .4]))/(lin(b)@np.float32([.1, .5, .4])); num += ok*r; den += ok
    s1 = 9; s2 = 45
    def f(s):
        if s < 20: return cv2.GaussianBlur(num, (0, 0), s), cv2.GaussianBlur(den, (0, 0), s)
        q = [cv2.resize(cv2.GaussianBlur(cv2.resize(z, (W//8, H//8), interpolation=cv2.INTER_AREA), (0, 0), s/8), (W, H), interpolation=cv2.INTER_LINEAR) for z in (num, den)]; return q
    a1, d1 = f(s1); a2, d2 = f(s2); a3, d3 = f(160); base = a3/(d3+1e-6); mid = np.where(d2 > .02, a2/(d2+1e-6), base); w2 = np.clip(d2/.12, 0, 1)*(1-.75*smooth); mid = mid*w2+base*(1-w2); w1 = np.clip(d1/.35, 0, 1)*(1-smooth); sh = (a1/(d1+1e-6))*w1+mid*(1-w1)
    sh = cv2.GaussianBlur(sh, (0, 0), 5); sh = np.clip(sh, .12, hi)*gain
    sh = .9*sh**1.12
    out = srgb((w+.006)*sh[..., None]*np.float32(warm))
    a = cv2.erode(m, np.ones((2*inset+1, 2*inset+1))) if inset else m; a = cv2.GaussianBlur(a, (0, 0), 1.1).astype(np.float32)/255
    if keep is not None: a *= 1-keep
    return np.clip(px*(1-a[..., None]) + out*a[..., None], 0, 255)
def clean(im, pts, s, ang, ratio=5):
    """Smear old mirrored print out of a brushed or foil reflection, along the box."""
    H, W = im.shape[:2]; k = int(s*6)|1; ker = np.zeros((k, k), np.float32); cv2.ellipse(ker, (k//2, k//2), (int(s*2.2), max(2, int(s*2.2/ratio))), ang, 0, 360, 1, -1); ker = cv2.GaussianBlur(ker, (0, 0), s*.3); ker /= ker.sum()
    a = cv2.GaussianBlur(poly((H, W), pts), (0, 0), 9).astype(np.float32)/255; b = cv2.filter2D(im, -1, ker); b += (rng.normal(0, 1.2, (H, W)))[..., None]; return (im*(1-a[..., None]) + b*a[..., None]).astype(np.float32)
W1=(.86,.915,1.0)
def sc_home():
    im = cv2.imread("scenes/home.jpg").astype(np.float32); hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV); H, W = im.shape[:2]
    E = [(585,985),(603,1035),(628,1088),(660,1081),(750,1055),(855,1027),(930,1013),(1000,992),(1100,967),(1200,937),(1300,910),(1400,887),(1500,863),(1600,838),(1700,807),(1760,790),(1848,769)]
    up = poly((H, W), [(x-(6 if i < 3 else 0), y-9) for i, (x, y) in enumerate(E)]+[(1848, 560), (560, 560)]); near = poly((H, W), [(x-(8 if i < 3 else 0), y+9) for i, (x, y) in enumerate(E)]+[(1848, 560), (540, 560)])
    k = ((up > 90) | ((near > 90) & (hsv[..., 1] < 120) & (hsv[..., 2] > 70))).astype(np.float32); keep = cv2.GaussianBlur(k, (0, 0), .9)
    im = face(im, None, "front-12", [(397, 1003), (1840, 748), (1836, 1032), (422, 1350)], [(0, 125, 172), (15, 150, 200)], 1.12, inset=3, keep=keep, warm=W1, smooth=.4)
    im = face(im, None, "end-12", [(236, 912), (394, 1001), (414, 1342), (257, 1232)], [(50, 205, 250)], 1.0, inset=3, warm=W1)
    blue = ((hsv[..., 0] > 100) & (hsv[..., 0] < 135) & (hsv[..., 1] > 95)).astype(np.uint8); blue = cv2.dilate(blue, np.ones((3, 3))); core = poly((H, W), [(326, 674), (1746, 474), (1790, 548), (1700, 566), (500, 754), (374, 780)]) > 90; kp = cv2.GaussianBlur(1-(core | (blue > 0)).astype(np.float32), (0, 0), .9)
    return face(im, None, "lip-12", [(314, 669), (1750, 469), (1804, 560), (369, 792)], [(95, 40, 32), (110, 50, 35)], 1.0, inset=0, keep=kp, warm=W1)
def sc_fish():
    im = clean(cv2.imread("scenes/fish.jpg").astype(np.float32), [(395, 965), (780, 885), (735, 960), (720, 1030), (420, 1030)], 34, -11); hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV); g = ((hsv[..., 1] < 70) & (hsv[..., 2] > 60)).astype(np.uint8); z = np.zeros(g.shape, np.uint8); e = lambda x: 972-.2041*(x-292); cv2.fillPoly(z, [np.int32([(1040, e(1040)-14), (1850, e(1850)-9), (1850, 760), (1040, 960)])], 1); keep = cv2.GaussianBlur(cv2.morphologyEx(g*z, cv2.MORPH_OPEN, np.ones((3, 3))).astype(np.float32), (0, 0), 1)
    im = face(im, None, "wfront-30", [(271, 710), (2076, 372), (2072, 609), (292, 972)], [(30, 170, 215), (112, 40, 22)], 1.0, inset=2, keep=keep, smooth=.9)
    im = face(im, None, "end-30", [(190, 624), (268, 710), (289, 970), (209, 872)], [(130, 50, 30)], 1.9, inset=2, smooth=1)
    return face(im, None, "wtop-30", [(189, 622), (1951, 311), (2074, 371), (272, 708)], [(50, 210, 252)], .98, inset=2, smooth=1)
def sc_cater():
    im = clean(clean(cv2.imread("scenes/cater.jpg").astype(np.float32), [(1440, 1590), (1950, 1385), (1950, 1480), (1500, 1690), (1440, 1690)], 40, -18), [(1000, 1585), (1080, 1625), (1080, 1690), (1000, 1660)], 14, 28, 2); d = lambda *q: [(900+x/1.3571, 850+y/1.3571) for x, y in q]
    im = face(im, None, "front-100", [(1169, 1309), (2249, 989), (2247, 1253), (1171, 1661)], [(125, 45, 22), (32, 36, 150)], 1.0, inset=2)
    im = face(im, None, "end-100", [(933, 1206), (1160, 1311), (1163, 1658), (939, 1521)], [(38, 40, 172)], 1.0, inset=1)
    foil = d((600, 100), (625, 150), (640, 195), (660, 240), (682, 270), (700, 305), (712, 345), (728, 386), (742, 390), (760, 380), (1000, 316), (1200, 262), (1398, 214), (1402, 200), (1385, 120), (1365, 60), (1500, -100), (600, -100))
    return face(im, None, "top-100", [(933, 1205), (2007, 939), (2248, 988), (1169, 1307)], [(150, 75, 50), (145, 65, 40)], 1.15, inset=2, off=[foil])
def sc_studio():
    im = cv2.imread("scenes/studio.jpg").astype(np.float32); B = [(806, 830), (821, 828), (1832, 438), (2010, 486), (2012, 700), (1020, 1166), (817, 1088)]; C = [(1557, 898), (1579, 895), (2364, 505), (2586, 556), (2575, 804), (1830, 1276), (1557, 1181)]
    im = face(im, None, "front-12", [(354, 827), (1296, 449), (1298, 668), (373, 1083)], [(100, 35, 18), (10, 165, 225)], 1.0, off=[B], smooth=1)
    im = face(im, None, "end-12", [(149, 759), (345, 826), (360, 1078), (168, 1006)], [(25, 205, 252)], 1.0, inset=3)
    im = face(im, None, "top-12", [(158, 757), (1109, 405), (1294, 448), (352, 824)], [(145, 70, 55)], 1.1, off=[B])
    im = face(im, None, "front-30", [(1013, 902), (2007, 489), (2009, 700), (1021, 1162)], [(15, 165, 225), (70, 30, 25), (120, 50, 20)], 1.0, off=[C], smooth=1)
    im = face(im, None, "end-30", [(809, 832), (1004, 902), (1016, 1162), (820, 1086)], [(145, 65, 30)], 1.0, inset=3)
    im = face(im, None, "top-30", [(823, 829), (1832, 441), (2006, 487), (1011, 899)], [(35, 205, 253)], .98, off=[C])
    im = face(im, None, "front-100", [(1833, 979), (2583, 560), (2573, 803), (1831, 1272)], [(110, 60, 45), (35, 40, 150)], 1.0, smooth=1)
    im = face(im, None, "end-100", [(1560, 900), (1822, 979), (1821, 1268), (1560, 1180)], [(45, 55, 205)], 1.0, inset=1)
    return face(im, None, "top-100", [(1580, 897), (2364, 508), (2583, 558), (1833, 976)], [(135, 70, 45)], 1.1)
def redden(im, pts, amt=1.0, blur=12):
    """the box is red now, so its yellow glow in the foil and steel turns red too"""
    H, W = im.shape[:2]; a = cv2.GaussianBlur(poly((H, W), pts), (0, 0), blur).astype(np.float32)/255 if blur else poly((H, W), pts).astype(np.float32)/255; b, g, r = [im[..., k] for k in range(3)]; s = np.clip((np.minimum(r, g)-b)/(np.maximum(r, g)+1), 0, 1)*a*amt; o = im.copy(); o[..., 1] = g*(1-.86*s); o[..., 2] = r*(1-.10*s); o[..., 0] = b*(1-.25*s)+.22*s*r*.6; return o
def sc_open():
    im = clean(cv2.imread("scenes/open.jpg").astype(np.float32), [(575, 1240), (1420, 940), (1440, 1030), (1000, 1190), (850, 1300), (600, 1300)], 42, -19)
    im = redden(im, [(480, 1262), (1815, 765), (1960, 760), (1700, 960), (1330, 1290), (1230, 1390), (900, 1390)]); im = redden(im, [(0, 520), (246, 480), (246, 860), (0, 940)], .8); im = redden(im, [(1708, 395), (1828, 418), (1826, 545), (1812, 770), (1806, 525), (1735, 548), (1700, 440)], 1, 1.2)
    im = redden(im, [(478, 948), (1826, 505), (1826, 545), (480, 990)], 1, 1.2)
    im = redden(im, [(236, 722), (500, 838), (512, 1266), (262, 1140)], 1, 2)
    im = face(im, None, "ofront-100", [(496, 964), (1820, 525), (1810, 762), (497, 1261)], [(20, 195, 240)], 1.0, inset=3, hi=.95, warm=W1, off=[[(480, 940), (1830, 500), (1830, 534), (480, 982)]])
    im = face(im, None, "end-100", [(243, 733), (478, 842), (497, 1258), (270, 1127)], [(46, 82, 232)], 1.0, inset=3, warm=W1, smooth=.6)
    im = face(im, None, "otop-100", [(254, 485), (1593, 147), (1813, 218), (467, 578)], [(190, 90, 60), (170, 75, 45)], 1.05, inset=2, warm=W1, smooth=.7)
    return face(im, None, "lip-100", [(472, 581), (1816, 220), (1834, 311), (505, 697)], [(110, 40, 25)], .85, inset=3, warm=W1)
def go(n): cv2.imwrite(f"scenes/new-{n}.png", np.clip(globals()["sc_"+n](), 0, 255).astype(np.uint8))
if __name__ == "__main__":
    with ProcessPoolExecutor(4) as e: list(e.map(go, sys.argv[1:] or ["home", "fish", "cater", "studio"]))
