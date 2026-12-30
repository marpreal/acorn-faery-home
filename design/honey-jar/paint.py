"""Paints the honey jar in the watercolour style of the cuckoo frame.

Each layer is an SVG with paper, pigment and ink filters. Chrome renders it
once to a picture, so the website does not have to run the filters.
    python3 design/honey-jar/paint.py [layer...]
"""
import math, os, random, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../src/assets/images/honey-jar")
INK = "#2e1708"
BODY = "M76 62C30 84 8 130 8 214V388C8 474 42 520 96 520H192C246 520 280 474 280 388V214C280 130 258 84 212 62Z"
HONEY = "M80 74C42 92 19 136 19 216V386C19 464 50 509 98 509H190C238 509 269 464 269 386V216C269 136 246 92 208 74Z"
DRIP = "M64 44H224Q238 44 238 58C238 70 262 82 262 120 262 160 263 204 254 204S246 150 243 126 228 88 218 88 206 106 196 106 186 84 172 84 158 100 146 100 134 82 120 82 108 104 98 104 86 90 76 90 57 104 50 124 46 168 37 168 28 150 32 124 50 72 50 58Q50 44 64 44Z"
rnd = random.Random(7)

def stroke(d, color, w=3, o=1, extra=""):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-opacity="{o}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def shape(d, fill, w=3, ink=INK, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{ink}" stroke-width="{w}" stroke-linejoin="round" {extra}/>'
def at(x, y, a, s, *c):
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.1f}) scale({s})">{"".join(c)}</g>'

def flower(x, y, s=1, a=0):
    petal = shape("M0 -3C-9 -7 -9 -19 0 -20C9 -19 9 -7 0 -3Z", "url(#red)", 2) + stroke("M-3 -15Q-1 -18 3 -16", "#f7b0a0", 2, .9) + stroke("M0 -6V-12", "#5e0d10", 1.5, .7)
    return at(x, y, a, s, *[f'<g transform="rotate({i*60})">{petal}</g>' for i in range(6)],
              f'<circle r="5.5" fill="#f2b21d" stroke="{INK}" stroke-width="2"/><circle cx="-1.5" cy="-1.8" r="1.7" fill="#fff0b0"/>')
def oak(x, y, a, s=1):
    d = "M0 2C-5 -3 -12 -2 -11 -8C-17 -10 -16 -17 -10 -18C-14 -24 -9 -30 -4 -27C-4 -34 4 -34 4 -27C9 -30 14 -24 10 -18C16 -17 17 -10 11 -8C12 -2 5 -3 0 2Z"
    return at(x, y, a, s, shape(d, "url(#leafwood)", 2.6), stroke("M0 4V-25M0 -9L-7 -13M0 -9L7 -13M0 -17L-5 -22M0 -17L5 -22", INK, 1.6, .8), stroke("M-8 -15Q-6 -18 -4 -18M5 -27Q3 -30 0 -30", "#f0c79a", 2, .8))
def nut(x, y, r):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#ball)" stroke="{INK}" stroke-width="2.4"/><ellipse cx="{x-r*.3}" cy="{y-r*.4}" rx="{r*.33}" ry="{r*.22}" fill="#fbe3c2" opacity=".85"/>'
def star(x, y, r):
    pts = " ".join(f"{x+(r if i%2==0 else r*.45)*math.sin(i*math.pi/5):.1f},{y-(r if i%2==0 else r*.45)*math.cos(i*math.pi/5):.1f}" for i in range(10))
    return f'<polygon points="{pts}" fill="#f0a21c" stroke="#b56a08" stroke-width="1"/>'

DEFS = f'''<defs>
<linearGradient id="honey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd66a"/><stop offset=".3" stop-color="#f6aa25"/><stop offset=".72" stop-color="#e98c16"/><stop offset="1" stop-color="#c0640c"/></linearGradient>
<radialGradient id="glow" cx=".42" cy=".36" r=".62"><stop offset="0" stop-color="#ffeaa0" stop-opacity=".75"/><stop offset=".6" stop-color="#ffc04a" stop-opacity=".12"/><stop offset="1" stop-color="#6e2a00" stop-opacity=".6"/></radialGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8ddb0"/><stop offset=".5" stop-color="#f4d58a"/><stop offset="1" stop-color="#a9764a"/></linearGradient>
<linearGradient id="drip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe184"/><stop offset=".45" stop-color="#fbb42c"/><stop offset="1" stop-color="#cf6f0b"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b97845"/><stop offset=".5" stop-color="#8d5228"/><stop offset="1" stop-color="#5f3013"/></linearGradient>
<linearGradient id="leafwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c99263"/><stop offset="1" stop-color="#7c4722"/></linearGradient>
<linearGradient id="twig" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2b07a"/><stop offset=".55" stop-color="#b87a42"/><stop offset="1" stop-color="#7d4a22"/></linearGradient>
<radialGradient id="ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d8a57a"/><stop offset=".6" stop-color="#985c34"/><stop offset="1" stop-color="#552a12"/></radialGradient>
<linearGradient id="teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccbd0"/><stop offset=".45" stop-color="#3f8fa6"/><stop offset="1" stop-color="#1d4f6e"/></linearGradient>
<radialGradient id="red" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#e2483f"/><stop offset="1" stop-color="#7d1015"/></radialGradient>
<radialGradient id="brass" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#ffeaa2"/><stop offset=".5" stop-color="#efa829"/><stop offset="1" stop-color="#a85a08"/></radialGradient>
<radialGradient id="face"><stop offset="0" stop-color="#fffdf0"/><stop offset=".7" stop-color="#fdf0cf"/><stop offset="1" stop-color="#eec598"/></radialGradient>
<radialGradient id="paper"><stop offset="0" stop-color="#fbf1c9"/><stop offset=".7" stop-color="#f5e6b2"/><stop offset="1" stop-color="#d9bd78"/></radialGradient>
<radialGradient id="fur" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#f3c27c"/><stop offset=".6" stop-color="#d1893e"/><stop offset="1" stop-color="#8d4f1c"/></radialGradient>
<linearGradient id="cap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ccbd0"/><stop offset="1" stop-color="#235a7c"/></linearGradient>
<clipPath id="in-honey"><path d="{HONEY}"/></clipPath>
<filter id="paint" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="wob"/>
 <feDisplacementMap in="SourceGraphic" in2="wob" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="art"/>
 <feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="5" seed="11"/>
 <feColorMatrix values="0 0 0 0 .27  0 0 0 0 .1  0 0 0 0 .02  .7 0 0 0 -.3" result="blot"/>
 <feComposite in="blot" in2="art" operator="in" result="pools"/>
 <feTurbulence type="fractalNoise" baseFrequency=".03 .02" numOctaves="5" seed="31"/>
 <feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .78  0 1.1 0 0 -.5" result="lift"/>
 <feComposite in="lift" in2="art" operator="in" result="washes"/>
 <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="5"/>
 <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .03  0 0 .42 0 -.13" result="g"/>
 <feComposite in="g" in2="art" operator="in" result="grain"/>
 <feMerge><feMergeNode in="art"/><feMergeNode in="washes"/><feMergeNode in="pools"/><feMergeNode in="grain"/></feMerge>
</filter>
<filter id="soft" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="blur"><feGaussianBlur stdDeviation="5"/></filter>
</defs>'''

def body():
    s = shape(BODY, "url(#glass)", 5.5)
    s += f'<path d="{HONEY}" fill="url(#honey)" stroke="#7a3506" stroke-width="3"/><g clip-path="url(#in-honey)"><path d="{HONEY}" fill="url(#glow)"/>'
    for _ in range(34):  # brush strokes following the sides of the jar
        x = rnd.uniform(24, 264); y = rnd.uniform(110, 440); l = rnd.uniform(30, 90); b = (x-144)*.07
        s += stroke(f"M{x:.0f} {y:.0f}q{b:.0f} {l/2:.0f} 0 {l:.0f}", rnd.choice(["#ffe9a0", "#ffd05a", "#9a4707", "#c9680c"]), rnd.uniform(2, 6), rnd.uniform(.14, .34))
    s += f'<path d="{HONEY}" fill="none" stroke="#5a2203" stroke-width="16" opacity=".4" filter="url(#blur)"/></g>'
    for x, y, r in ((27, 300, 3), (31, 322, 2), (263, 250, 3.4), (260, 268, 2), (34, 452, 3.6), (45, 470, 2.4), (250, 462, 3), (240, 482, 2.2), (262, 390, 2.6), (28, 398, 2.4)):
        s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffe08a" fill-opacity=".7" stroke="#8a3f06" stroke-width="1.2"/><circle cx="{x-r*.3:.1f}" cy="{y-r*.3:.1f}" r="{r*.35:.1f}" fill="#fff"/>'
    s += stroke("M17 372V224C17 172 27 134 48 108", "#fffbe8", 7, .85) + stroke("M18 412V394", "#fffbe8", 7, .8) + stroke("M271 236V350", "#ffe9b8", 4, .6) + stroke("M60 500Q74 511 98 512", "#ffe1a0", 4, .7)
    # carved frame of the label
    F = "M58 116H230Q262 116 259 146V334Q262 364 230 363H58Q26 364 29 334V146Q26 116 58 116Z"
    s += stroke(F, INK, 5, .55, 'transform="translate(2 5)" filter="url(#blur)"') + shape(F, "url(#wood)", 5)
    for i in range(26):  # grain
        y = 121+i*9.4; s += stroke(f"M{33+rnd.uniform(0,3):.0f} {y:.0f}q5 {rnd.uniform(-3,3):.0f} 9 0M{247+rnd.uniform(0,2):.0f} {y+3:.0f}q4 {rnd.uniform(-3,3):.0f} 8 0", "#3c1b09", 1.3, .5)
    s += stroke("M34 330V148Q32 121 60 121H226", "#e3ae7c", 3, .8)
    s += shape("M64 130H224Q244 130 244 150V328Q244 348 224 348H64Q44 348 44 328V150Q44 130 64 130Z", "url(#paper)", 4.5)
    for x in (82, 133, 196): s += stroke(f"M{x} 136q3 90 -1 206", "#a37a34", 9, .1)
    for x, y, a, k in ((36, 352, -128, 1.05), (52, 366, 176, .95), (24, 334, -72, .85), (252, 352, 128, 1.05), (236, 366, -176, .95), (264, 334, 72, .85)): s += oak(x, y, a, k)
    for x, y, r in ((36, 350, 8.5), (48, 360, 7), (30, 364, 7), (252, 350, 8.5), (240, 360, 7), (258, 364, 7)): s += nut(x, y, r)
    # the wheel is the clock of the cuckoo
    cx, cy = 144, 431; leaves = ""
    for ring, r, n in ((0, 77, 30), (1, 70, 26)):
        for i in range(n):
            a = 360/n*i+ring*6; t = math.radians(a)
            leaves += at(cx+r*math.sin(t), cy-r*math.cos(t), a+rnd.uniform(-28, 28)+38, rnd.uniform(.85, 1.1), shape("M0 8C-8 3 -8 -6 0 -11C8 -6 8 3 0 8Z", rnd.choice(["#2f7a3c", "#1f5f35", "#4b9443", "#2a6d4a"]), 1.8, "#0f2c18"), stroke("M0 5V-6", "#b9dc8a", 1.2, .6))
    s += f'<circle cx="{cx}" cy="{cy}" r="76" fill="#17442a" stroke="{INK}" stroke-width="7"/>' + leaves
    s += f'<circle cx="{cx}" cy="{cy}" r="64" fill="url(#face)" stroke="{INK}" stroke-width="5"/><circle cx="{cx}" cy="{cy}" r="60" fill="none" stroke="#c98a4e" stroke-width="2.5" opacity=".7"/>'
    for a in (45, 135, 225, 315): t = math.radians(a); s += star(cx+48*math.sin(t), cy-48*math.cos(t), 6.5)
    s += f'<circle cx="{cx}" cy="{cy}" r="27" fill="url(#brass)" stroke="{INK}" stroke-width="4"/>' + stroke("M127 420Q133 409 146 409", "#fffbe0", 4, .9)
    return s + flower(72, 416, 1, 8) + flower(216, 416, 1, -8)

def lid():
    s = shape("M134 19C124 14 124 1 144 1S164 14 154 19Z", "url(#brass)", 3.6) + stroke("M133 9Q136 5 142 5", "#fffbe0", 2.6, .9)
    s += shape("M86 17Q144 11 202 17Q213 18 212 32T200 48Q144 52 88 48Q76 47 76 32T86 17Z", "url(#teal)", 5)
    for x in (97, 116, 136, 157, 177, 194): s += stroke(f"M{x} 16q-2 16 0 33", "#0f2c3e", 2.6, .9) + stroke(f"M{x+4} 19q-1 10 0 {rnd.uniform(10,22):.0f}", "#c9ecdf", 2.4, .7)
    for _ in range(26):
        x = rnd.uniform(82, 206); y = rnd.uniform(19, 38); s += stroke(f"M{x:.0f} {y:.0f}v{rnd.uniform(4,9):.0f}", rnd.choice(["#d7f0dc", "#173f58", "#6fb7a8"]), 1.4, .55)
    return s + stroke("M80 42Q144 49 208 42", "#123a50", 3, .55)

def drip():
    s = shape(DRIP, "url(#drip)", 4, "#6b2f05")
    s += stroke("M238 62C236 78 256 92 256 124L255 192M206 100Q200 100 192 84M154 95Q148 97 140 86M106 98Q101 100 92 90", "#b85c08", 4, .55)
    s += stroke("M66 53Q100 49 148 52M162 53H176", "#fffdf0", 5.5, .95) + stroke("M41 112Q35 128 36 152M252 176V190M247 104Q253 116 253 130", "#fffdf0", 4, .9) + stroke("M96 90V95M144 88V92M194 90V97", "#fff6c8", 4, .8)
    return s
FUR = 'fill="url(#fur)" stroke="#4a2409" stroke-width="3.4" stroke-linejoin="round"'
def hairs(pts, l=7):
    return "".join(stroke(f"M{x} {y}q{dx} {l*.6} {dx*.6} {l}", "#7a4116", 1.7, .65) for x, y, dx in pts)
def bear():
    s = f'<path d="M84 150C80 96 96 70 128 70S176 96 172 150Z" {FUR}/>'
    for x in (97, 159): s += f'<circle cx="{x}" cy="30" r="13" {FUR}/><circle cx="{x}" cy="31" r="6.5" fill="#8d4f2a"/>'
    s += f'<path d="M128 20C156 20 170 38 170 60S152 96 128 96 86 82 86 60 100 20 128 20Z" {FUR}/>' + stroke("M121 23Q124 14 129 21Q132 13 136 23", "#4a2409", 2.4)
    s += hairs([(92,58,-3),(94,72,-3),(101,83,-2),(164,58,3),(162,72,3),(154,83,2),(104,32,-2),(151,32,2),(113,28,-1),(144,28,1)]) + stroke("M101 38Q112 27 126 28", "#fde2b0", 4, .6)
    s += '<ellipse cx="128" cy="70" rx="21" ry="16" fill="#f8dfae" stroke="#a5682c" stroke-width="1.6"/>'
    s += stroke("M104 43Q109 39 114 42M142 42Q147 39 152 43", "#4a2409", 2.6) + f'<ellipse cx="128" cy="62" rx="6.8" ry="4.8" fill="{INK}"/><ellipse cx="126" cy="60.500" rx="2" ry="1.100" fill="#fff" opacity=".8"/>'
    s += stroke("M128 66V71M117 70Q121 78 128 72Q135 78 139 70", INK, 2.4) + "".join(f'<ellipse cx="{x}" cy="67" rx="7" ry="5" fill="#d9503a" opacity=".35"/>' for x in (100, 156))
    return s + shape("M137 74Q144 72 145 78 146 87 142.500 87T139 80Q136 79 137 74Z", "#ffbe38", 1.6, "#8a4a08")
def arm():
    return f'<path d="M70 100V4C70 -13 95 -13 95 4V100Z" {FUR}/>' + hairs([(74,24,-1),(90,30,1),(75,46,-1),(90,54,1),(80,38,1)]) + '<ellipse cx="82.5" cy="11" rx="6" ry="5" fill="#8d4f2a"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="2.3" fill="#8d4f2a"/>' for x, y in ((76,1.5),(82.5,-1),(89,1.5)))
def paw():
    return f'<path d="M80 58C78 44 84 37 92 37S106 44 104 58C102 64 82 64 80 58Z" {FUR}/>' + stroke("M88 60V54M96 60V54", "#4a2409", 2.4)
def close():
    """Two twigs, crossed, to close the jar"""
    def twig(a, bud):
        bark = shape("M-4 -19C-1 -21 3 -20 4 -18L3.4 -6 4.6 4 3.600 18C1 20.500 -3 20 -4.500 18L-3.400 7 -4.800 -5Z", "url(#twig)", 2.6)
        knot = shape("M3.500 -9L9 -13.500 10.500 -11 4 -5Z", "url(#twig)", 2.2) if bud else shape("M-4 8L-9 4.500 -10 7.500 -4 12Z", "url(#twig)", 2.2)
        return at(20, 20, a, .92, knot, bark, stroke("M-1.500 -16L-2 -4M1.500 -2L1 14M-1.800 4V13", "#5f3013", 1.3, .75), stroke("M1.200 -17V-8", "#ffe9c4", 1.6, .9), '<ellipse cx="0" cy="-19" rx="3" ry="1.300" fill="#f7dcae"/>')
    return twig(-45, False) + twig(45, True)
def nightcap():
    s = shape("M100 26C102 2 112 -22 124 -26 110 -30 94 -24 88 -8 98 -14 104 -12 106 -10 118 -14 150 -4 156 26Z", "url(#cap)", 3) + shape("M100 26C102 2 112 -22 124 -26 142 -22 154 0 156 26Z", "url(#cap)", 3)
    s += star(121, 11, 6) + star(140, 2, 5) + star(131, -13, 3.5) + stroke("M110 2Q114 -10 121 -17", "#d5f1ea", 3, .6)
    return s + shape("M98 20Q128 8 158 20Q163 24 159 31Q128 20 97 31Q93 24 98 20Z", "#fdf3d3", 3) + f'<circle cx="87" cy="-4" r="8" fill="#fdf3d3" stroke="{INK}" stroke-width="3"/>'

# name: (painter, x, y, width, height), in the units of the jar
LAYERS = {
    "body": (body, -4, 50, 296, 482), "lid": (lid, 66, -8, 156, 68), "drip": (drip, 20, 34, 254, 180),
    "bear": (bear, 74, 6, 108, 150), "arm": (arm, 60, -20, 46, 126), "nightcap": (nightcap, 70, -36, 100, 76), "paw": (paw, 74, 32, 36, 36),
    "close": (close, 0, 0, 40, 40),
}
SCALE = 2.5

def render(name, paint, x, y, w, h, out=OUT, scale=SCALE):
    os.makedirs(out, exist_ok=True)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w*scale:g}" height="{h*scale:g}">{DEFS}<g filter="url(#paint)">{paint()}</g></svg>'
    with tempfile.TemporaryDirectory() as tmp:
        page, png = os.path.join(tmp, "p.html"), os.path.join(tmp, "p.png")
        open(page, "w").write(f"<body style='margin:0;overflow:hidden'>{svg}")
        subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile", "--default-background-color=00000000", "--hide-scrollbars", "--force-device-scale-factor=1", f"--window-size={math.ceil(w*scale)},{math.ceil(h*scale)}", f"--screenshot={png}", f"file://{page}"], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=50)
        subprocess.run(["magick", png, "-quality", "86", os.path.join(out, name + ".webp")], check=True)

if __name__ == "__main__":
    for name in sys.argv[1:] or LAYERS:
        render(name, *LAYERS[name])
