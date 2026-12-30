"""Paints the forest sprite shown while the server wakes up.

Like the honey jar: an ink and watercolour SVG that Chrome renders to pictures.
    python3 design/fairy/paint.py [layer...]
"""
import math, os, random, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../src/assets/images/fairy")
INK = "#2b1c0c"
rnd = random.Random(12)

def line(d, c=INK, w=1.2, o=1):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-opacity="{o}" stroke-linecap="round" stroke-linejoin="round"/>'
def shape(d, fill, w=1.5, ink=INK, o=1):
    return f'<path d="{d}" fill="{fill}" fill-opacity="{o}" stroke="{ink}" stroke-width="{w}" stroke-linejoin="round"/>'
def dot(x, y, r, c, o=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" opacity="{o}"/>'
def smooth(p, closed=False):
    """A curve through the points (Catmull-Rom)"""
    n = len(p); g = (lambda i: p[i % n]) if closed else (lambda i: p[min(max(i, 0), n-1)])
    d = f"M{p[0][0]:.1f} {p[0][1]:.1f}"
    for i in range(n if closed else n-1):
        a, b, c, e = g(i-1), g(i), g(i+1), g(i+2)
        d += f"C{b[0]+(c[0]-a[0])/6:.1f} {b[1]+(c[1]-a[1])/6:.1f} {c[0]-(e[0]-b[0])/6:.1f} {c[1]-(e[1]-b[1])/6:.1f} {c[0]:.1f} {c[1]:.1f}"
    return d + ("Z" if closed else "")
def samples(p, n=14):
    """Points and normals along a curve through p"""
    out = []; m = len(p)-1; g = lambda i: p[min(max(i, 0), m)]
    for k in range(n+1):
        t = k/n*m; i = min(int(t), m-1); t -= i; a, b, c, e = g(i-1), g(i), g(i+1), g(i+2)
        f = lambda j: .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t**3)
        q = lambda j: .5*((c[j]-a[j])+2*(2*a[j]-5*b[j]+4*c[j]-e[j])*t+3*(3*b[j]-a[j]-3*c[j]+e[j])*t*t)
        l = math.hypot(q(0), q(1)) or 1; out.append((f(0), f(1), -q(1)/l, q(0)/l))
    return out
def limb(p, widths, fill="url(#skin)"):
    """A thin arm or leg, with the width given at each point"""
    s = samples(p, 18); w = []
    for k in range(19):
        t = k/18*(len(widths)-1); i = min(int(t), len(widths)-2); w.append(widths[i]+(widths[i+1]-widths[i])*(t-i))
    L = [(x+nx*v, y+ny*v) for (x, y, nx, ny), v in zip(s, w)]; R = [(x-nx*v, y-ny*v) for (x, y, nx, ny), v in zip(s, w)]
    o = shape(smooth(L+R[::-1], True), fill)
    o += line(smooth([(x+nx*v*.45, y+ny*v*.45) for (x, y, nx, ny), v in list(zip(s, w))[2:9]]), "#fbeeb4", 1.5, .7)
    for k in range(2, 17, 2):  # little hatching on the shaded side
        x, y, nx, ny = s[k]; v = w[k]; o += line(f"M{x-nx*v:.1f} {y-ny*v:.1f}L{x-nx*v*.3+ny:.1f} {y-ny*v*.3-nx:.1f}", "#4d451a", .8, .6)
    return o
def leaf(x, y, a, l, w, bend=0, fill="url(#leaf)", o=1, veins=6, ink=INK, iw=1.4):
    """A leaf that grows from x, y at an angle (0 is up), with its veins"""
    t = math.radians(a); ux, uy = math.sin(t), -math.cos(t); px, py = -uy, ux
    mid = lambda k: (x+ux*l*k+px*bend*math.sin(k*math.pi*.5)*k, y+uy*l*k+py*bend*math.sin(k*math.pi*.5)*k)
    prof = [0, .5, .86, 1, .93, .7, .36, 0]; L = []; R = []
    for i, v in enumerate(prof):
        mx, my = mid(i/7); j = v*w*(1+rnd.uniform(-.06, .06)); L.append((mx+px*j, my+py*j)); R.append((mx-px*j, my-py*j))
    s = shape(smooth(L)+"L"+smooth(R[::-1])[1:]+"Z", fill, iw, ink, o)
    s += line(smooth([mid(i/6) for i in range(7)]), ink, iw*.75, .8)
    for i in range(1, veins+1):
        k = i/(veins+1.6); mx, my = mid(k); ex, ey = mid(min(k+.16, 1)); v = w*.72*prof[min(7, math.ceil((k+.16)*7))]
        for sgn in (1, -1): s += line(f"M{mx:.1f} {my:.1f}Q{(mx+ex)/2+px*v*.6*sgn:.1f} {(my+ey)/2+py*v*.6*sgn:.1f} {ex+px*v*sgn:.1f} {ey+py*v*sgn:.1f}", ink, iw*.5, .6)
    return s
def mirror(s, x=150): return f'<g transform="translate({2*x} 0) scale(-1 1)">{s}</g>'

DEFS = f'''<defs>
<linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d795"/><stop offset=".5" stop-color="#bba659"/><stop offset="1" stop-color="#7c7a35"/></linearGradient>
<radialGradient id="face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#f6e8b6"/><stop offset=".6" stop-color="#d3bf74"/><stop offset="1" stop-color="#8c8840"/></radialGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9cf62"/><stop offset=".5" stop-color="#7a9a38"/><stop offset="1" stop-color="#3f5d22"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#88a445"/><stop offset="1" stop-color="#2f4a1f"/></linearGradient>
<linearGradient id="autumn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c24a"/><stop offset=".55" stop-color="#c0812a"/><stop offset="1" stop-color="#7a3f17"/></linearGradient>
<linearGradient id="wing" gradientUnits="userSpaceOnUse" x1="150" y1="170" x2="30" y2="60"><stop offset="0" stop-color="#9aa845"/><stop offset=".4" stop-color="#eed98a"/><stop offset=".8" stop-color="#e9b55c"/><stop offset="1" stop-color="#c4703a"/></linearGradient>
<linearGradient id="wing2" gradientUnits="userSpaceOnUse" x1="150" y1="170" x2="50" y2="280"><stop offset="0" stop-color="#8f9f3e"/><stop offset=".5" stop-color="#ecd488"/><stop offset="1" stop-color="#cf8242"/></linearGradient>
<radialGradient id="cap" cx=".4" cy=".25" r=".8"><stop offset="0" stop-color="#ee6a45"/><stop offset=".5" stop-color="#c32c22"/><stop offset="1" stop-color="#6f0f12"/></radialGradient>
<linearGradient id="stem" x1="0" x2="1"><stop offset="0" stop-color="#fbf1d3"/><stop offset="1" stop-color="#b79c6c"/></linearGradient>
<linearGradient id="bell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6fc0"/><stop offset=".6" stop-color="#b9a2e0"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient>
<filter id="paint" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="wob"/>
 <feDisplacementMap in="SourceGraphic" in2="wob" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="art"/>
 <feTurbulence type="fractalNoise" baseFrequency=".03 .04" numOctaves="5" seed="11"/>
 <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .14  0 0 0 0 .02  1.1 0 0 0 -.45" result="blot"/>
 <feComposite in="blot" in2="art" operator="in" result="pools"/>
 <feTurbulence type="fractalNoise" baseFrequency=".04 .03" numOctaves="5" seed="31"/>
 <feColorMatrix values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .75  0 1 0 0 -.46" result="lift"/>
 <feComposite in="lift" in2="art" operator="in" result="washes"/>
 <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="5"/>
 <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .12  0 0 0 0 .03  0 0 .42 0 -.13" result="g"/>
 <feComposite in="g" in2="art" operator="in" result="grain"/>
 <feMerge><feMergeNode in="art"/><feMergeNode in="washes"/><feMergeNode in="pools"/><feMergeNode in="grain"/></feMerge>
</filter></defs>'''

def wing():
    """The left one. The page mirrors it"""
    s = leaf(149, 182, -142, 118, 25, -12, "url(#wing2)", .8, 9, "#5a4a1c", 1.2)
    s += leaf(149, 176, -104, 112, 21, 14, "url(#wing2)", .78, 8, "#5a4a1c", 1.2)
    s += leaf(149, 170, -52, 158, 37, -7, "url(#wing)", .8, 13, "#5a4a1c", 1.3)
    return s

def body():
    s = limb([(156, 218), (170, 244), (165, 270), (156, 296), (155, 322), (151, 334), (138, 342)], [6.8, 5.8, 5.4, 4.6, 3.2, 3.8, .6])        # standing leg
    s += limb([(145, 218), (122, 234), (106, 246), (122, 268), (140, 283), (147, 292), (148, 308)], [6.8, 6, 6, 4.6, 3.2, 3.8, .6])       # folded leg
    for x, y, a in ((106, 246, -110), (108, 250, -140), (170, 246, 70), (168, 252, 100)): s += leaf(x, y, a, 15, 3.6, 2, "url(#dark)", 1, 2, INK, 1)
    s += limb([(163, 160), (184, 172), (200, 184), (207, 166), (212, 148)], [4.6, 4, 4, 3, 2.4])          # arm with the flower
    s += limb([(150, 134), (150, 150), (150, 166)], [5, 5.4, 9])
    s += shape("M137 158C140 153 160 153 163 158C167 172 160 188 162 204L166 222C158 230 142 230 134 222L138 204C140 188 133 172 137 158Z", "url(#dark)")
    # tunic: rows of leaves, from the skirt up
    for x, y, a, l, w, f in ((136, 212, -160, 40, 7, "dark"), (164, 212, 160, 40, 7, "dark"), (143, 214, -172, 46, 7.5, "leaf"), (157, 214, 172, 46, 7.5, "leaf"), (150, 214, 180, 50, 8, "autumn"),
                             (139, 190, -170, 32, 7, "leaf"), (161, 190, 170, 32, 7, "leaf"), (150, 190, 180, 34, 8, "leaf"), (140, 170, -168, 30, 7, "dark"), (160, 170, 168, 30, 7, "dark"), (150, 168, 180, 32, 8, "leaf"),
                             (146, 158, -118, 25, 6, "autumn"), (154, 158, 118, 25, 6, "autumn"), (147, 157, -150, 24, 6, "leaf"), (153, 157, 150, 24, 6, "leaf")):
        s += leaf(x, y, a, l, w, rnd.uniform(-4, 4), f"url(#{f})", 1, 4, INK, 1.2)
    s += line("M134 214Q150 222 166 214", "#5a3716", 3.4) + line("M134 213Q150 221 166 213", "#c99a55", 1.4) + shape("M146 215C144 224 156 224 154 215Z", "#b5762f") + shape("M145 214Q150 208 155 214Q150 218 145 214Z", "#6b3f1a")
    head, s = s, ""
    # ears
    ear = shape("M126 112C108 96 86 88 66 88C76 100 92 118 124 126Z", "url(#face)", 1.6) + shape("M120 114C106 103 92 96 78 93C90 104 102 114 121 121Z", "#b9583f", .9, "#6b2f1c", .75) + line("M118 117Q100 107 84 97", "#6b2f1c", .8, .7)
    s += ear + mirror(ear)
    # wispy hair
    for x0, y0, x1, y1, b in ((124,104,108,142,-8),(126,106,116,150,-6),(128,110,122,146,-3),(123,102,98,130,-8),(176,104,192,142,8),(174,106,184,150,6),(172,110,178,146,3),(177,102,202,130,8)):
        s += line(f"M{x0} {y0}Q{(x0+x1)/2+b} {(y0+y1)/2} {x1} {y1}", "#4a2c12", 3) + line(f"M{x0} {y0}Q{(x0+x1)/2+b} {(y0+y1)/2} {x1} {y1}", "#a5682c", 1.2)
    # face
    s += shape("M150 80C172 80 181 94 179 109C178 122 166 130 159 139C154 145 146 145 141 139C134 130 122 122 121 109C119 94 128 80 150 80Z", "url(#face)", 1.7)
    for x in (131, 169): s += f'<ellipse cx="{x}" cy="122" rx="7" ry="4.500" fill="#cf5b3c" opacity=".38"/>'
    eye = shape("M128 111C130 102 143 102 146 112C141 118.500 132 118 128 111Z", "#fffbe6", 1.1) + dot(138.300, 110.600, 5.200, "#4a7a2c") + dot(138.300, 110.600, 3.300, "#171007") + dot(136.500, 108.500, 1.700, "#fff") + dot(140, 112.500, .8, "#fff", .8)
    eye += line("M126.500 111C130 102 142 101 147 111.500", INK, 2.200) + line("M126.500 111L123 108.500M128.500 107L126 104", INK, 1.200) + line("M130 118Q137 121 144 117", "#6b5a25", .900, .800)
    s += eye + mirror(eye) + line("M126 101Q134 94 145 101", "#4a2c12", 2.200) + line("M174 98Q166 91 155 100", "#4a2c12", 2.200)
    s += line("M151 110Q147 119 146.500 121.500Q150 126 154 121.500", "#6b4a1c", 1.300) + dot(150, 120, 1.700, "#fff3c4", .8)
    s += line("M134.500 124.500C140 130.500 156 131.500 166 121.500", INK, 2) + line("M141 130Q149 133 157 129.500", "#a5503a", 1.600, .7) + line("M145 135.500Q150 137.500 155 135", "#6b5a25", .900, .700)
    s += line("M134 123.500Q135.500 125 136.500 126.500M167 121Q166.500 123 165 124.500", INK, 1.300) + line("M133 118Q130 124 133 130M168 116Q172 122 168 128", "#6b5a25", .900, .700)
    for x, y in ((127,115),(130,117.500),(172,115),(170,118),(133,116)): s += dot(x, y, .9, "#8a5a24", .8)
    # leaf hat with a curled tip and a drop of dew
    s += shape("M116 99C120 80 132 58 152 40C164 29 178 26 188 33C195 39 192 48 185 47C181 46 181 41 184 40C176 36 168 44 166 54C166 70 176 82 184 99C172 92 160 90 150 90S128 92 116 99Z", "url(#autumn)", 1.8)
    for d in ("M150 90C150 72 154 56 170 38", "M134 92C138 74 146 58 160 42", "M167 91C164 76 160 64 163 52", "M124 95C129 80 138 66 148 53"): s += line(d, "#6b3513", 1.1, .75)
    for y, k in ((82, 14), (72, 11), (62, 8)): s += line(f"M{150-k} {y}q{k/2} -5 {k} -1M{152+k*.2:.0f} {y-1}q{k/2:.0f} -4 {k*.8:.0f} 1", "#6b3513", .8, .6)
    s += line("M128 84Q136 66 150 52", "#fbe49a", 2, .6)
    for x, a, l, f in ((118, -118, 24, "leaf"), (126, -150, 18, "dark"), (138, -168, 15, "leaf"), (150, 180, 13, "dark"), (162, 168, 15, "leaf"), (174, 150, 18, "dark"), (182, 118, 24, "leaf")): s += leaf(x, 95-abs(150-x)*-.08-4, a, l, 6, 0, f"url(#{f})", 1, 3, INK, 1.1)
    for x, y in ((112, 90), (108, 94), (115, 96)): s += dot(x+10, y-6, 3.6, INK) + dot(x+10, y-6, 2.8, "#c32c22") + dot(x+9, y-7, .9, "#fff")
    s += line("M186 47Q187 52 186 55", "#6b8a9a", .8) + shape("M186 54C181 61 182 66 186 66S191 61 186 54Z", "#cfeaf0", 1, "#3f6a7a", .9) + dot(184.700, 61.500, 1.100, "#fff")
    s = head + f'<g transform="translate(150 140) scale(1.16) translate(-150 -140)">{s}</g>'
    # arm with the hand by the chin
    s += limb([(138, 161), (120, 174), (108, 186), (116, 170), (127, 153)], [4.600, 4, 4.200, 3.200, 2.600])
    for x1, y1, x2, y2 in ((126, 154, 127, 143), (127, 154, 132, 144), (128, 155, 136, 148), (126, 155, 121, 147)): s += line(f"M{x1} {y1}L{x2} {y2}", INK, 4.200) + line(f"M{x1} {y1}L{x2} {y2}", "#d8c57c", 2.300)
    # bellflower lantern
    s += line("M209 160C212 134 216 116 232 112C246 109 252 118 250 128", INK, 3.600) + line("M209 160C212 134 216 116 232 112C246 109 252 118 250 128", "#7f9f3a", 1.900) + leaf(219, 120, -30, 20, 5, 3, "url(#leaf)", 1, 3, INK, 1)
    s += shape("M250 127C240 129 237 140 236 150C234 156 230 158 229 160C235 159 238 162 241 165C244 161 247 161 250 165C253 161 256 161 259 165C262 162 265 159 271 160C270 158 266 156 264 150C263 140 260 129 250 127Z", "url(#bell)", 1.500, "#33234f")
    s += line("M250 130V162M243 133Q240 146 240 161M257 133Q260 146 260 161", "#4d3a78", .900, .800) + shape("M243 131Q250 122 257 131Q250 135 243 131Z", "url(#dark)", 1.100) + line("M250 162V168", "#c08a1c", 1.600) + dot(250, 169, 2.200, "#ffd95e")
    for x1, y1, x2, y2 in ((210, 150, 216, 146), (210, 153, 217, 150), (210, 156, 216, 154), (209, 150, 207, 143)): s += line(f"M{x1} {y1}L{x2} {y2}", INK, 4) + line(f"M{x1} {y1}L{x2} {y2}", "#d8c57c", 2.200)
    return s

def mushroom():
    s = "".join(leaf(x, 402, a, l, 3, b, f"url(#{f})", 1, 0, INK, 1) for x, a, l, b, f in ((120,-26,34,-8,"dark"),(128,-12,40,-5,"leaf"),(176,14,38,6,"leaf"),(183,30,32,8,"dark")))
    s += shape("M138 358C141 376 136 390 128 402H172C164 390 159 376 162 358Z", "url(#stem)", 1.7) + line("M145 368Q144 386 139 400M155 368Q157 386 160 399M150 372V398", "#8a6f42", .9, .7)
    s += shape("M132 366Q150 376 168 366Q166 380 160 377Q155 384 150 378Q145 384 140 377Q133 380 132 366Z", "#fbf1d3", 1.3)
    s += shape("M86 362C92 372 208 372 214 362C200 354 100 354 86 362Z", "#ead9ae", 1.5) + "".join(line(f"M{150+k*5} 357L{150+k*7.6:.0f} 368", "#8a6f42", .8, .7) for k in range(-7, 8))
    s += shape("M84 363C82 342 114 330 150 330S218 342 216 363C200 355 176 353 150 353S100 355 84 363Z", "url(#cap)", 1.8)
    for x, y, a, b in ((112, 345, 7, 4), (134, 337, 5, 2.6), (166, 346, 7.5, 3.6), (192, 349, 5.5, 3.6), (184, 338, 4, 2), (140, 348, 4, 2.2), (97, 353, 4, 2.6)): s += f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="#fdf3da" stroke="#7a5a3a" stroke-width=".9"/>'
    s += line("M104 339Q122 333 140 332.500", "#ffd0b0", 2, .7)
    s += shape("M98 406C102 397 112 399 116 394C122 389 130 393 136 392C144 389 152 394 160 391C168 389 176 392 182 395C190 397 198 398 202 406Z", "url(#dark)", 1.5)
    for _ in range(46):
        x = rnd.uniform(104, 197); y = rnd.uniform(396, 404); s += line(f"M{x:.0f} {y:.0f}q1 -3 3 -3", rnd.choice(["#c3d67a", "#24391a"]), 1, .7)
    return s + leaf(112, 398, -62, 20, 5, 0, "url(#autumn)", 1, 3, INK, 1) + leaf(190, 399, 58, 18, 5, 0, "url(#autumn)", 1, 3, INK, 1)

# name: (painter, x, y, width, height)
LAYERS = {"wing": (wing, 0, 20, 156, 270), "body": (body, 44, 2, 236, 350), "mushroom": (mushroom, 70, 322, 160, 86)}
SCALE = 2.4
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or LAYERS:
        paint, x, y, w, h = LAYERS[name]; W, H = math.ceil(w*SCALE), math.ceil(h*SCALE)
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w*SCALE:g}" height="{h*SCALE:g}">{DEFS}<g filter="url(#paint)">{paint()}</g></svg>'
        with tempfile.TemporaryDirectory() as tmp:
            page, png = os.path.join(tmp, "p.html"), os.path.join(tmp, "p.png")
            open(page, "w").write(f"<body style='margin:0;overflow:hidden'>{svg}")
            subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile", "--default-background-color=00000000", "--hide-scrollbars", "--force-device-scale-factor=1", f"--window-size={W},{H}", f"--screenshot={png}", f"file://{page}"], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=50)
            subprocess.run(["magick", png, "-quality", "86", os.path.join(OUT, name + ".webp")], check=True)
