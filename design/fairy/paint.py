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
<linearGradient id="hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0f08"/><stop offset="1" stop-color="#4a2a16"/></linearGradient>
<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6"/></filter>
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

HEAD = "translate(150 140) rotate(-4) scale(1.16) translate(-150 -140)"
EYE = "M142.500 117.500C142 107.500 132.500 101.500 120.500 103.500C120.500 113.500 130.500 122.500 142.500 117.500Z"
def eyes():
    """Black from corner to corner, with only the light of the lantern on them. Goes over the paint, whose washes would grey them"""
    s = f'<path d="{EYE}" fill="#000"/>'
    s += mirror(s)
    for x in (129, 167): s += f'<ellipse cx="{x}" cy="107.500" rx="1.900" ry="1.400" fill="#fff" transform="rotate(-24 {x} 107.500)"/>'
    return f'<g transform="{HEAD}">{s}</g>'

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
    # dark, tangled hair behind the face
    def lock(x0, y0, x1, y1, b, w=4.5):
        mx, my = (x0+x1)/2+b, (y0+y1)/2
        return (shape(f"M{x0-w} {y0}Q{mx-w} {my} {x1} {y1}Q{mx+w} {my} {x0+w} {y0}Z", "url(#hair)", 1.1)
                + line(f"M{x0} {y0+4}Q{mx} {my} {x1} {y1-3}", "#8a5a34", .8, .7))
    mane = "M124 100C108 108 104 126 98 140C101 141 104 139 106 137C104 146 104 154 100 162C107 161 112 156 115 151C115 157 117 161 121 164C123 156 129 150 134 140L150 128L166 140C171 150 176 156 180 163C183 160 185 156 185 150C189 156 194 160 201 161C197 153 196 146 194 137C197 139 200 140 203 139C196 126 192 108 176 100Z"
    s += shape(mane, "url(#hair)", 1.5)
    for d in ("M120 112C110 124 110 144 104 158", "M124 116C116 130 118 146 120 158", "M116 110C108 120 106 130 102 138", "M128 126C124 136 122 144 121 152", "M180 112C190 124 190 144 197 158", "M176 116C184 130 182 146 181 157", "M184 110C192 120 194 130 199 137", "M172 126C176 136 178 144 179 151"): s += line(d, "#8a5a34", .9, .75)
    # ears
    ear = shape("M126 114C110 98 88 87 64 80C72 97 92 121 125 128Z", "url(#face)", 1.6) + shape("M121 116C106 104 92 95 77 88C88 103 102 116 121 123Z", "#a8452f", .9, "#5a2415", .75) + line("M118 118Q100 107 84 94", "#5a2415", .8, .7)
    s += ear + mirror(ear)
    # face: broad cheekbones and a small pointed chin
    face = "M150 80C174 80 186 94 184 108C183 120 174 128 166 135C160 141 155 146 150 146S140 141 134 135C126 128 117 120 116 108C114 94 126 80 150 80Z"
    s += shape(face, "url(#face)", 1.7)
    soft = lambda x, y, rx, ry, c, o, a=0: f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}" transform="rotate({a} {x} {y})" filter="url(#soft)"/>'
    s += f'<clipPath id="in-face"><path d="{face}"/></clipPath><g clip-path="url(#in-face)">'
    s += soft(150, 90, 32, 9, "#4d451a", .6)                                                               # shadow of the hood
    for x, a in ((131, 24), (169, -24)): s += soft(x, 110, 16, 10, "#5b4a1e", .6, a)                       # sunken eyes
    for x in (125, 175): s += soft(x, 124, 9, 5.5, "#c9482c", .6)
    s += soft(150, 121, 4, 3, "#c9482c", .45) + soft(150, 141, 12, 3.5, "#6b5a25", .45) + "</g>"
    # sockets of the eyes: eyes() fills them in
    eye = shape(EYE, "#050304", 1.8, "#050304") + line("M120 104Q116.500 102.500 114.500 99.500M123 101.500Q120.500 99 120 96", "#050304", 1.2)
    eye += line("M125 117.500Q132 123.500 141 121", "#5a4a1c", .9, .8)
    s += eye + mirror(eye)
    # one eyebrow higher than the other
    s += line("M121.500 99Q131 94.500 141.500 101", "#2a170b", 2.2) + line("M157.500 97.500Q167 90.500 180.500 97", "#2a170b", 2.2)
    # upturned nose
    s += line("M147.500 121.500Q145.500 123.500 148 124.500Q150 126 152.200 124.500Q154.500 123.500 152.500 121.500", "#5a3a16", 1.2) + dot(150, 121, 1.5, "#fff3c4", .8)
    # sly, lopsided grin, with little teeth and a fang
    s += '<g transform="translate(150 133) rotate(4) scale(.93) translate(-150.500 -132)">'
    s += shape("M137 130C144 132.500 157 132.500 168.500 123.500C166 132 159 136.500 152 136.300C145 136 140 133.800 137 130Z", "#3a0f0c", 1.4)
    s += shape("M141 131.300C148 133 158 132 166.500 125.600C165 129 162.500 131.300 161 132.300L159.600 135L157.800 133.300C152 134.700 145.500 134 141 131.300Z", "#fbf3d6", .6)
    for x, y0, y1 in ((146, 132.200, 133.700), (150, 132.300, 134.200), (154, 131.700, 133.900), (157.800, 130.600, 133.200), (161.500, 128.800, 131.800)): s += line(f"M{x} {y0}L{x} {y1}", "#6b4a2c", .5, .75)
    s += line("M137.500 128.200Q135.500 129.300 136 131.500M167.500 121.500Q170.500 122 170.500 125", INK, 1.2) + line("M172.500 119.500Q175.500 124 171.500 129", "#6b4a1c", 1, .7) + line("M147 141Q151 142.500 155.500 140.800", "#6b5a25", .9, .7)
    s += "</g>"
    for x, y in ((122,118),(125,120.500),(128,118.500),(172,118.500),(175,120.500),(178,118)): s += dot(x, y, .85, "#7a4218", .8)
    # tousled fringe
    for x0, y0, x1, y1, b in ((126,88,115,113,-6),(133,86,127,102,-2),(174,88,186,112,6),(166,86,172,98,2),(141,86,139,99,1),(158,86,161,96,-1)): s += lock(x0, y0, x1, y1, b, 3.4)
    # hood: a withered leaf that comes to a point on the forehead, with a curled tip and a drop of dew
    s += shape("M110 104C113 82 130 58 152 40C164 29 178 26 188 33C195 39 192 48 185 47C181 46 181 41 184 40C176 36 168 44 166 54C167 72 184 84 190 103C180 95 170 91 162 90C157 91 153 96 150 102C146 95 142 91 136 90.500C127 92 118 96 110 104Z", "url(#autumn)", 1.8)
    for d in ("M150 100C149 76 154 56 170 38", "M131 91C137 74 146 58 160 42", "M171 92C165 77 160 64 163 52", "M117 97C126 80 138 66 148 53", "M182 95C174 82 167 72 164 62"): s += line(d, "#6b3513", 1.1, .75)
    for d in ("M150 84Q142 80 135 82M150 84Q158 79 166 80", "M150 72Q144 69 139 71M151 72Q157 68 163 69", "M153 61Q149 58 146 60"): s += line(d, "#6b3513", .8, .6)
    s += line("M122 86Q132 68 148 53", "#fbe49a", 2, .6)
    for x, y, a, l, f in ((117, 95, -108, 25, "leaf"), (120, 93, -150, 19, "dark"), (122, 91, -62, 17, "leaf")): s += leaf(x, y, a, l, 6, 0, f"url(#{f})", 1, 3, INK, 1.1)
    for x, y in ((122, 86), (117, 90), (124, 92)): s += dot(x, y, 3.6, INK) + dot(x, y, 2.8, "#c32c22") + dot(x-1, y-1, .9, "#fff")
    s += line("M186 47Q187 52 186 55", "#6b8a9a", .8) + shape("M186 54C181 61 182 66 186 66S191 61 186 54Z", "#cfeaf0", 1, "#3f6a7a", .9) + dot(184.700, 61.500, 1.100, "#fff")
    s = head + f'<g transform="{HEAD}">{s}</g>'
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
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w*SCALE:g}" height="{h*SCALE:g}">{DEFS}<g filter="url(#paint)">{paint()}</g>{eyes() if name == 'body' else ''}</svg>'
        with tempfile.TemporaryDirectory() as tmp:
            page, png = os.path.join(tmp, "p.html"), os.path.join(tmp, "p.png")
            open(page, "w").write(f"<body style='margin:0;overflow:hidden'>{svg}")
            subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile", "--default-background-color=00000000", "--hide-scrollbars", "--force-device-scale-factor=1", f"--window-size={W},{H}", f"--screenshot={png}", f"file://{page}"], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=50)
            subprocess.run(["magick", png, "-quality", "86", os.path.join(OUT, name + ".webp")], check=True)
