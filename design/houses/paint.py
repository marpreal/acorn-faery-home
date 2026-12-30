"""Paints the little houses that lead home and the signs of the home page,
like the honey jar. Every house has its door apart, so that it can open.
    python3 design/houses/paint.py [picture...]
"""
import importlib.util, math, os, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("jar", os.path.join(HERE, "../honey-jar/paint.py"))
jar = importlib.util.module_from_spec(spec); spec.loader.exec_module(jar)
INK, stroke, shape, at, flower, oak = jar.INK, jar.stroke, jar.shape, jar.at, jar.flower, jar.oak
rnd = jar.random.Random(5)
OUT = os.path.join(HERE, "../../src/assets/images/houses")
GREENS = ["#2f7a3c", "#1f5f35", "#4b9443", "#5d9a3e"]

jar.DEFS = jar.DEFS.replace("</defs>", '''
<radialGradient id="lit" cx=".5" cy=".6" r=".75"><stop offset="0" stop-color="#fff6c4"/><stop offset=".55" stop-color="#ffc85a"/><stop offset="1" stop-color="#c8701a"/></radialGradient>
<linearGradient id="stem" x1="0" x2="1"><stop offset="0" stop-color="#cdb27c"/><stop offset=".4" stop-color="#fbf0cc"/><stop offset="1" stop-color="#b99860"/></linearGradient>
<radialGradient id="capred" cx=".38" cy=".22" r=".9"><stop offset="0" stop-color="#ee7350"/><stop offset=".5" stop-color="#c93826"/><stop offset="1" stop-color="#7a1713"/></radialGradient>
<radialGradient id="pot" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="#ea6148"/><stop offset=".5" stop-color="#bf2a24"/><stop offset="1" stop-color="#6a1015"/></radialGradient>
<radialGradient id="acorn" cx=".38" cy=".2" r=".95"><stop offset="0" stop-color="#e2a55e"/><stop offset=".5" stop-color="#b06c30"/><stop offset="1" stop-color="#643212"/></radialGradient>
<radialGradient id="cupule" cx=".38" cy=".2" r=".95"><stop offset="0" stop-color="#c9b077"/><stop offset=".55" stop-color="#8f7440"/><stop offset="1" stop-color="#4f3a1b"/></radialGradient>
<linearGradient id="greendoor" x1="0" x2="1"><stop offset="0" stop-color="#6fa564"/><stop offset="1" stop-color="#2c6240"/></linearGradient>
<linearGradient id="board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98d55"/><stop offset=".5" stop-color="#a5682f"/><stop offset="1" stop-color="#744218"/></linearGradient>
</defs>''')

def arch(x, y, w, h):
    return f"M{x} {y}V{y-h+w/2:g}a{w/2:g} {w/2:g} 0 0 1 {w} 0V{y}Z"
def dot(x, y, r, fill, w=2):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="{w}"/>'
def bell(x, y, s=1, fill="#6f94d6"):
    return stroke(f"M{x} {y+16*s}Q{x-2} {y+8*s} {x} {y}", "#3f6d2e", 2) + "".join(at(x, y, a, s, f'<ellipse cy="-4" rx="2.800" ry="4" fill="{fill}" stroke="#2b3f78" stroke-width="1"/>') for a in range(0, 360, 72)) + f'<circle cx="{x}" cy="{y}" r="{1.8*s}" fill="#ffe08a"/>'
def ground():
    s = f'<path d="M6 184Q30 170 100 172T194 184Q180 197 100 197T6 184Z" fill="#5f7c38" stroke="{INK}" stroke-width="3"/>'
    for i in range(44):
        x = 14+i*4; y = 187+6*math.sin(i*2.3); s += stroke(f"M{x} {y:.0f}q{rnd.uniform(-3,3):.1f} -6 {rnd.uniform(-4,4):.1f} -{rnd.uniform(8,13):.0f}", rnd.choice(["#8fae50", "#3f6428", "#a9c267"]), 2, .9)
    return s
def path_stones(x):
    return "".join(f'<ellipse cx="{x+d}" cy="{y}" rx="{r}" ry="3" fill="#d9c79c" stroke="{INK}" stroke-width="1.500"/>' for d, y, r in ((-7, 187, 7), (8, 189, 7), (-2, 194, 8)))
def mouse(x, y, s=1, dress="#4a7fa0"):
    fur, f = "#c79f76", lambda d, c: shape(d, c, 2)
    return at(x, y, 0, s, f("M-9 0C-10 -14 -5 -19 0 -19S10 -14 9 0Z", dress), dot(-8.5, -35, 7.5, fur), dot(8.5, -35, 7.5, fur), '<circle cx="-8.500" cy="-35" r="4.600" fill="#f0b3a2"/><circle cx="8.500" cy="-35" r="4.600" fill="#f0b3a2"/>',
              f("M0 -35C7 -35 9 -28 7 -23C5 -18 2 -14 0 -14S-5 -18 -7 -23C-9 -28 -7 -35 0 -35Z", fur), f'<circle cx="-4" cy="-26" r="1.600" fill="{INK}"/><circle cx="4" cy="-26" r="1.600" fill="{INK}"/><ellipse cy="-17" rx="2.200" ry="1.700" fill="#d9705f"/>',
              stroke("M-4 -18L-12 -20M-4 -17L-11 -15M4 -18L12 -20M4 -17L11 -15", INK, .9, .7), f'<path d="M-4 -13H4L5 0H-5Z" fill="#fdf3d3"/>')
def inside(x, y, w, h, dress):
    return shape(arch(x, y, w, h), "url(#lit)", 5) + stroke(f"M{x+4} {y-h*.62:.0f}h9M{x+w-13} {y-h*.62:.0f}h9", "#8a4a16", 2.4, .8) + mouse(x+w/2, y-1, h/52, dress)
def door(x, y, w, h, fill):
    s = shape(arch(x, y, w, h), fill, 4)
    for i in (1, 2, 3): s += stroke(f"M{x+w*i/4:.1f} {y-h+(9 if i != 2 else 5)}V{y-3}", INK, 1.5, .5)
    return s + stroke(f"M{x+2} {y-h*.62:.0f}h{w*.4:.0f}M{x+2} {y-h*.2:.0f}h{w*.4:.0f}", "#2a1a10", 3.2) + shape(f"M{x+w/2-5:.0f} {y-h*.7:.0f}h10v9h-10Z", "url(#lit)", 2) + dot(x+w-6, y-h*.4, 2.6, "url(#brass)", 1.5)
def pane(x, y, r):
    return dot(x, y, r, "url(#lit)", 4) + stroke(f"M{x} {y-r}V{y+r}M{x-r} {y}H{x+r}", INK, 2.2) + stroke(f"M{x-r*.6:.1f} {y-r*.35:.1f}q{r*.2:.1f} -{r*.3:.1f} {r*.4:.1f} -{r*.35:.1f}", "#fffbe0", 2, .9)
def lantern(x, y):
    return stroke(f"M{x} {y-10}V{y-4}", INK, 2) + shape(f"M{x-4} {y-4}h8l1.500 10h-11Z", "url(#lit)", 2) + shape(f"M{x-6} {y-3}L{x} {y-9}L{x+6} {y-3}Z", "#6b3a18", 1.8)
def signboard():
    """Where the page writes Home"""
    s = shape("M165 196L166 158H173L174 196Z", "url(#wood)", 2.5) + shape("M138 146Q160 141 184 144L197 156 185 169Q160 167 139 170Q143 158 138 146Z", "url(#board)", 3.2)
    return s + stroke("M145 150Q164 147 182 148", "#f0c48c", 2, .7) + stroke("M145 166Q164 163 182 165", "#4a2410", 1.4, .5)

# --- Books: a toadstool
def toadstool():
    s = shape("M130 40L132 6H148L149 46Z", "#a0694a", 3.5) + stroke("M133 16H147M132 26H148M140 7V16M136 16V26", "#5e3520", 1.5, .7) + shape("M128 1H152V9H128Z", "#7d4a2e", 3)
    s += ground() + shape("M58 88C48 118 36 150 42 183Q100 192 156 183C162 150 150 118 140 88Z", "url(#stem)", 4.5)
    for x, b in ((56, -5), (64, -4), (124, 3), (134, 5), (147, 7)): s += stroke(f"M{x} 112q{b} 32 {b} 60", "#8d6f3e", 2, .4)
    s += f'<path d="M12 84Q100 64 188 84Q180 106 100 108T12 84Z" fill="#f0dcaa" stroke="{INK}" stroke-width="4"/>'
    for i in range(27): t = i/26; s += stroke(f"M{62+76*t:.0f} 86L{20+160*t:.0f} {90+15*math.sin(math.pi*t):.0f}", "#97713c", 1.5, .65)
    s += shape("M8 88C2 42 50 14 100 14S198 42 192 88C182 96 160 86 142 90S116 94 100 90 70 86 52 91 16 96 8 88Z", "url(#capred)", 5)
    for x, y, a, b, r in ((58, 40, 14, 9, -24), (104, 29, 11, 6, 0), (28, 68, 8, 9, 14), (92, 60, 12, 8, -4), (146, 48, 10, 8, 26), (172, 74, 8, 8, -10), (130, 76, 8, 5, 6), (60, 76, 8, 5, -8)):
        s += f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" transform="rotate({r} {x} {y})" fill="#fdf3d3" stroke="#7a1713" stroke-width="1.800"/>'
    s += stroke("M20 58Q34 30 66 22", "#ffd0b0", 4, .6) + inside(*TOADSTOOL, "#4a7fa0") + shape("M58 128Q84 104 112 126L116 134Q84 114 56 137Z", "url(#wood)", 3) + lantern(64, 146)
    s += pane(133, 128, 12) + shape("M118 143H149L146 151H121Z", "url(#wood)", 2.5) + "".join(dot(x, 142, 3.4, c, 1.4) for x, c in ((123, "#e2483f"), (130, "#f2b21d"), (137, "#e2483f"), (144, "#6f94d6")))
    s += path_stones(86)
    for y, w, c, dx in ((188, 27, "#2c6a7c", 0), (181, 23, "#a62f28", 2), (174, 25, "#d59a2b", -1)):
        s += shape(f"M{17+dx} {y}h{w}v-7h-{w}Z", c, 2.4) + stroke(f"M{20+dx} {y-3.5}h{w-9}", "#fdf0c8", 1.3, .8)
    return s + bell(10, 172, 1) + bell(50, 178, .9) + bell(122, 178, 1) + signboard()
TOADSTOOL = (69, 184, 32, 54)

# --- Recipes: a teapot
def teapot():
    s = ground() + stroke("M44 92C4 74 -4 146 42 152", INK, 19) + stroke("M44 92C4 74 -4 146 42 152", "#ae2722", 11) + stroke("M36 86C14 84 8 104 13 124", "#f5937a", 3, .7)
    s += shape("M140 116C166 116 158 84 178 66L196 73C188 92 190 140 142 160Z", "url(#pot)", 4.5) + shape("M174 65Q186 60 199 70L196 79Q184 71 172 72Z", "url(#brass)", 3) + stroke("M161 118Q168 98 180 82", "#f5937a", 3, .6)
    s += shape("M52 176H76L72 190H55ZM122 176H146L143 190H126Z", "url(#brass)", 3.5)
    s += shape("M96 66C142 66 164 96 164 130S138 186 96 186 28 164 28 130 50 66 96 66Z", "url(#pot)", 5)
    s += stroke("M38 126Q40 92 68 78", "#ffc3a8", 6, .65) + stroke("M37 146V138", "#ffc3a8", 5, .6)
    s += shape("M50 70C52 38 74 26 96 26S140 38 142 70Q96 82 50 70Z", "url(#pot)", 4.5) + shape("M46 66Q96 82 146 66L148 75Q96 92 44 75Z", "url(#brass)", 3.5) + stroke("M60 58Q64 42 80 36", "#ffc3a8", 4, .65)
    s += dot(96, 18, 9, "url(#brass)", 3.5) + stroke("M91 15Q93 11 98 12", "#fffbe0", 2.4, .9)
    for i in range(9): x = 53+i*10.8; s += dot(round(x, 1), round(76+7*math.sin(math.pi*i/8), 1), 2.2, "#fdf3d3", 1.1)
    s += jar.at(96, 52, 0, .62, *[green_leaf(0, 0, a) for a in (-100, 100, -60, 60)]) + flower(96, 52, .55)
    s += inside(*TEAPOT, "#7b8f3a") + lantern(108, 128) + pane(133, 118, 13)
    s += stroke("M44 104Q72 121 101 104", INK, 1.6) + "".join(shape(f"M{x} {y}l9 1-5 10Z", c, 1.6) for x, y, c in ((46, 105, "#f2b21d"), (57, 109, "#fdf3d3"), (69, 111, "#5d9a3e"), (81, 110, "#fdf3d3"), (93, 106, "#f2b21d")))
    # a table with a pie and a cup
    table = shape("M100 171H146V177H100Z", "url(#board)", 2.8) + stroke("M107 178V191M139 178V191", INK, 5) + stroke("M107 178V190M139 178V190", "#a5682f", 2.4)
    table += shape("M104 164H126L122 171H108Z", "#e8dcc0", 2) + shape("M103 164Q105 154 115 154T127 164Z", "#e0a04c", 2.2) + stroke("M110 161L113 157M116 161L119 157", "#7a3f12", 1.5)
    table += shape("M131 162H142V167Q141 171 137 171T131 167Z", "#8ccbd0", 2) + stroke("M142 164q4 0 1 4", INK, 1.6)
    s += path_stones(76) + at(-4, 0, 0, 1, table)
    return s + bell(14, 172, 1, "#f0dca0") + bell(32, 178, .9, "#e98a86") + signboard()
TEAPOT = (60, 185, 32, 54)
def green_leaf(x, y, a, s=1):
    return at(x, y, a, s, shape("M0 0C-9 -5 -9 -17 0 -24C9 -17 9 -5 0 0Z", rnd.choice(GREENS), 2.4, "#0f2c18"), stroke("M0 -2V-18", "#b9dc8a", 1.4, .7))

# --- Diary: an acorn
def acorn():
    s = ground() + shape("M112 34C110 18 118 10 128 2L140 10C130 18 130 24 131 38Z", "url(#cupule)", 4) + shape("M124 -1L144 11 141 15 121 4Z", "#6b4a24", 2.6)
    s += shape("M34 82C32 124 42 160 66 184Q100 192 134 184C158 160 168 124 166 82Z", "url(#acorn)", 5)
    for i in range(24):
        x = 42+i*5; b = (x-100)*-.16; s += stroke(f"M{x} {rnd.uniform(102,118):.0f}q{b*.2:.1f} 26 {b:.1f} {rnd.uniform(34,56):.0f}", rnd.choice(["#5d2e10", "#f0bf7c", "#7d4418"]), 1.8, .38)
    s += shape("M20 90C12 48 56 24 100 24S188 48 180 90C166 106 34 106 20 90Z", "url(#cupule)", 5)
    cap = ""
    for r in range(7):  # scales, row by row
        y = 32+r*10.5; half = 80*math.sqrt(max(.05, 1-((95-y)/72)**2)); n = max(3, round(half/8.5))
        for i in range(n+1):
            x = 100-half+2*half*(i+(.5 if r % 2 else 0))/n
            if x < 100+half: cap += shape(f"M{x-9:.1f} {y-5:.1f}Q{x-8:.1f} {y+8:.1f} {x:.1f} {y+11:.1f}Q{x+8:.1f} {y+8:.1f} {x+9:.1f} {y-5:.1f}", rnd.choice(["#b99d62", "#9c8149", "#a98c52", "#8a6f3b"]), 1.7, "#40290f")
    s += f'<clipPath id="cupclip"><path d="M22 89C15 50 57 26 100 26S185 50 178 89C164 103 36 103 22 89Z"/></clipPath><g clip-path="url(#cupclip)">{cap}<path d="M20 90C36 104 164 104 180 90V110H20Z" fill="#2e1708" opacity=".25"/></g>' + stroke("M32 70Q42 42 76 34", "#f4e2ae", 4, .5)
    s += shape("M80 62L100 42 121 62 117 66 100 50 84 66Z", "url(#wood)", 3) + pane(100, 68, 12)
    s += inside(*ACORN, "#9a4a6a") + lantern(101, 118)
    for x in (56, 143):
        s += shape(arch(x-7, 144, 14, 24), "url(#lit)", 3) + stroke(f"M{x} 121V143M{x-7} 134H{x+7}", INK, 1.8)
        for a in (x-14, x+8): s += shape(f"M{a} 124h6v19h-6Z", "url(#greendoor)", 2.2) + stroke(f"M{a+1.5} 130h3M{a+1.5} 136h3", "#17442a", 1.3)
    s += path_stones(101)
    # ink and a feather
    s += shape("M20 188V178Q20 173 25 173V169H35V173Q40 173 40 178V188Z", "#2f5d7c", 2.6) + stroke("M24 184V179", "#a9d6e0", 2.2, .9) + shape("M31 170C28 150 34 134 48 126C52 142 46 158 32 170Z", "#fdf3d3", 2.4) + stroke("M31 171Q36 150 46 131M36 156L43 153M38 149L45 145M35 156L32 149", "#8a6238", 1.4, .8)
    return s + bell(58, 180, .9, "#c79ad6") + bell(126, 179, 1, "#c79ad6") + oak(152, 105, 170, .55) + signboard()
ACORN = (83, 185, 36, 56)

# --- The signs of the home page
def sign(icon, leaf):
    def paint():
        s = shape("M8 12Q60 7 118 11T206 9L233 40 207 72Q150 68 108 72T9 69Q16 40 8 12Z", "url(#board)", 5)
        for y, b in ((20, 3), (31, -3), (46, 4), (57, -2), (64, 2)): s += stroke(f"M18 {y}q50 {b} 96 0t94 {-b}", "#4a2410", 1.8, .36)
        s += stroke("M16 17Q70 12 118 16T203 15", "#f7d09a", 3.4, .75) + stroke("M150 38q12 -8 24 0q-12 8 -24 0", "#4a2410", 1.6, .3)
        s += dot(217, 40, 3.6, "url(#brass)", 2)
        return s + leaf() + icon()
    return paint
def book():
    s = shape("M6 26Q26 18 40 27Q54 18 74 26V62Q54 55 40 64Q26 55 6 62Z", "#8f2a22", 4) + shape("M10 22Q28 14 40 24V59Q26 50 10 57Z", "#fdf0c8", 3) + shape("M70 22Q52 14 40 24V59Q54 50 70 57Z", "#f3dfa8", 3)
    return s + stroke("M16 29Q26 25 35 30M16 37Q26 33 35 38M16 45Q26 41 35 46M45 46Q54 41 64 45", "#8a6238", 1.8, .8) + jar.star(55, 32, 8) + shape("M52 54L58 52V70L55 66 52 71Z", "#2c6a7c", 2)
def pie():
    s = stroke("M27 16q-5 -6 0 -11M41 14q-5 -6 0 -12M55 16q-5 -6 0 -11", "#fdf3d3", 3, .85) + shape("M8 44H74L66 65Q41 71 16 65Z", "url(#teal)", 4) + stroke("M18 50L22 61", "#d7f0dc", 3, .8)
    s += shape("M4 45C6 27 24 21 41 21S76 27 78 45C70 50 64 43 58 47S46 50 41 46 28 43 23 48 10 50 4 45Z", "#e0a04c", 4) + stroke("M16 35Q26 27 38 26", "#ffe3a8", 3.4, .8)
    return s + stroke("M32 39L36 32M42 40V32M52 39L48 32", "#7a3f12", 2.6) + "".join(dot(x, y, 4, c, 1.8) for x, y, c in ((64, 24, "#3b4a9a"), (71, 29, "#5a68bd"), (69, 20, "#3b4a9a")))
def quill():
    s = shape("M10 28L48 20 56 60 18 68Z", "#6b3a5a", 4) + shape("M14 31L46 24 52 56 21 62Z", "#8d4f78", 1.8) + stroke("M18 29L25 64", "#d9a13a", 2.6) + at(36, 44, -12, .8, jar.star(0, 0, 9))
    return s + shape("M44 62C40 38 54 14 78 4C82 28 72 50 46 62Z", "#fdf3d3", 3.4) + stroke("M41 70Q50 42 73 12", "#8a6238", 2.4) + stroke("M53 42L65 40M58 33L70 30M50 48L46 38M56 36L54 24", "#b99a5e", 1.7, .9)
ivy = lambda: green_leaf(190, 72, 62, .8) + green_leaf(196, 70, 18, .65) + green_leaf(182, 72, 108, .6)
SIGN = (-2, -2, 240, 80)

HOUSE = (-6, -6, 210, 208)
def hinged(place, fill): return lambda: door(*place, fill)
PICTURES = {
    "toadstool": (toadstool, *HOUSE), "toadstool-door": (hinged(TOADSTOOL, "url(#wood)"), *HOUSE),
    "teapot": (teapot, *HOUSE), "teapot-door": (hinged(TEAPOT, "url(#teal)"), *HOUSE),
    "acorn": (acorn, *HOUSE), "acorn-door": (hinged(ACORN, "url(#greendoor)"), *HOUSE),
    "sign-books": (sign(book, lambda: ivy() + flower(178, 70, .5)), *SIGN),
    "sign-recipes": (sign(pie, lambda: ivy() + "".join(dot(x, y, 4.5, "url(#red)", 2) for x, y in ((180, 72), (187, 76)))), *SIGN),
    "sign-diary": (sign(quill, lambda: oak(186, 73, -48, .7) + oak(193, 73, 22, .8) + jar.nut(188, 71, 4.5)), *SIGN),
}

if __name__ == "__main__":
    names = sys.argv[1:] or list(PICTURES)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda n: jar.render(n, *PICTURES[n], OUT, 2), names))
