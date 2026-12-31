"""Draws the recipes of the "Recetario de dulces".
    python3 design/recipe-drawings/dulces.py
"""
import math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "icons")  # paint.py turns them into watercolours
INK = "#4a2a14"

def E(x, y, rx, ry, fill, w=2.2): return f'<ellipse cx="{x:g}" cy="{y:g}" rx="{rx:g}" ry="{ry:g}" fill="{fill}" stroke="{INK}" stroke-width="{w:g}"/>'
def P(d, fill, w=2.2): return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{w:g}"/>'
def L(d, color=INK, w=1.8): return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w:g}"/>'
def T(x, y, a, s, *c): return f'<g transform="translate({x:g} {y:g}) rotate({a:g}) scale({s:g})">{"".join(c)}</g>'
def plate(y=75): return E(60, y, 50, 8, "#e8eef0") + E(60, y-1.5, 36, 4.5, "#fff", 0)
def steam(x, y): return "".join(L(f"M{x+d} {y}q-4 -5 0 -9t0 -8", "#c9b99a", 2.2) for d in (-10, 0, 10))
def cinnamon(x, y, a, s=1): return T(x, y, a, s, P("M-18 -3.5H18V3.500H-18Z", "#a5602c", 1.8), L("M-15 -0.500H14", "#6e3b16", 1.4), E(18, 0, 2, 3.5, "#d19258", 1.4))
def hazelnut(x, y, s=1, a=0): return T(x, y, a, s, P("M0 -8C7 -7 8 1 0 8C-8 1 -7 -7 0 -8Z", "#b9743a", 1.8), P("M-6.500 -2C-6 -8 6 -8 6.500 -2Q0 -5 -6.500 -2Z", "#e2bd8a", 1.4), L("M-2 1Q-2 3 -1 4", "#ecc79a", 1.3))
def berry(x, y, r=3.4, c="#4a55a5"): return E(x, y, r, r, c, 1.3) + E(x-r*.3, y-r*.35, r*.3, r*.25, "#fff", 0)
def almond(x, y, a=0, s=1): return T(x, y, a, s, P("M0 -7C5 -3 4 5 0 7C-4 5 -5 -3 0 -7Z", "#e8bf87", 1.5), L("M0 -4V4", "#a8692f", 1))
def slab(x, y, w, h, layers, top):
    """A square slice seen from a corner: layers are (height, colour) from the top"""
    s = P(f"M{x} {y}L{x+18} {y-12}H{x+w+18}L{x+w} {y}Z", top)
    s2 = ""
    for i, (dh, c) in enumerate(layers):
        s2 += P(f"M{x} {y}H{x+w}L{x+w+18} {y-12}V{y-12+dh}L{x+w} {y+dh}H{x}Z", c, 1.8) + L(f"M{x+w} {y}V{y+dh}"); y += dh
    return s2 + s

def galletas():
    def one(x, y, s, a):
        flecks = "".join(T(18*math.sin(i*2.1)*(.4+.1*(i % 5)), 11*math.cos(i*1.7)*(.4+.1*(i % 4)), i*47, 1, E(0, 0, 3.6, 1.7, "#f6e3b8", .9)) for i in range(11))
        return T(x, y, a, s, P("M-26 0C-28 -12 -10 -17 2 -16C18 -16 28 -9 26 1C26 12 12 17 -1 16C-16 17 -26 11 -26 0Z", "#c98f4c"), flecks)
    oat = L("M101 74Q98 50 105 24", "#a88436", 2.2) + "".join(T(x, y, a, 1, P("M0 0C-5 -4 -4 -11 0 -14C4 -11 5 -4 0 0Z", "#e8c566", 1.4)) for x, y, a in ((105, 25, 8), (102, 36, -38), (103, 37, 42), (100, 49, -42), (101, 50, 42)))
    return plate() + oat + one(38, 57, 1, -4) + one(72, 60, .95, 6) + one(54, 34, 1, 3)
def tiramisu():
    s = plate(78) + slab(20, 30, 58, 0, [(9, "#fff6df"), (9, "#c08a50"), (9, "#fff0cf"), (9, "#b57d45"), (7, "#fff6df")], "#6b3d1e")
    s += "".join(E(26+i*7.3, 26-3*(i % 3), 1.1, .8, "#3c1d0b", 0) for i in range(9)) + P("M34 30Q36 38 40 30ZM60 30Q63 41 67 30Z", "#fff6df", 1.4)
    bean = lambda x, y, a: T(x, y, a, 1, E(0, 0, 6, 4, "#5a2f16", 1.6), L("M-5 0Q0 -2.500 5 0", "#2a1206", 1.4))
    return s + bean(100, 68, 20) + bean(108, 74, -25) + bean(16, 77, 30)
def natillas():
    maria = E(66, 33, 20, 12, "#dfae68") + E(66, 33, 15.5, 8.6, "#e9bf7f", 1.1) + "".join(E(66+18*math.cos(i*.4), 33+10.4*math.sin(i*.4), .9, .7, "#9a6428", 0) for i in range(16)) + L("M58 33h16M61 30h10M61 36h10", "#a8702f", 1.6)
    return plate(79) + P("M16 40Q18 76 46 77H74Q102 76 104 40Z", "#7fb3bd") + E(60, 40, 44, 13, "#a9d0d4") + E(60, 41, 38, 9.5, "#f8dc7c", 1.6) + maria + L("M24 54Q30 68 42 71", "#d5eef0", 3) + cinnamon(28, 32, -38, .95) + "".join(E(x, y, 1, .7, "#9a5a24", 0) for x, y in ((40, 43), (48, 46), (90, 42), (84, 46), (56, 48)))
def santiago():
    cross = "M57 26L60 21L63 26L62 33H71C75 28 79 32 76 35C79 38 75 42 71 37H62L61.500 47L60 54L58.500 47L58 37H49C45 42 41 38 44 35C41 32 45 28 49 33H58Z"
    return plate(76) + P("M14 38V58C14 68 34 74 60 74S106 68 106 58V38Z", "#cf954f") + E(60, 38, 46, 20, "#fffaf0") + T(0, 0, 0, 1, f'<path d="{cross}" fill="#b9793a" stroke="{INK}" stroke-width="1.200"/>') + L("M20 60q3 3 7 5M88 66q7 -2 11 -5M46 70h9", "#8f5a24", 1.6) + almond(20, 78, 70) + almond(100, 78, -60)
def arnadi():
    s = P("M20 54C20 40 40 34 47 14Q60 2 73 14C80 34 100 40 100 54Z", "#e0832a")
    s += "".join(almond(x, y, a, .95) for x, y, a in ((60, 16, 0), (49, 27, 14), (70, 27, -14), (40, 41, 22), (60, 36, 0), (80, 41, -22), (50, 49, 6), (70, 49, -6), (29, 50, 30), (91, 50, -30)))
    s += "".join(E(x, y, 1.6, 2.8, "#fff0c4", 1) for x, y in ((55, 26), (65, 25), (50, 38), (70, 38), (60, 48), (39, 51), (81, 51)))
    return E(60, 80, 44, 6, "#e6d3ae", 0) + s + P("M8 52H112L108 58C104 76 88 80 60 80S16 76 12 58Z", "#b5562c") + L("M20 62Q28 72 44 74", "#e09a6c", 3)
def cookies():
    chip = lambda x, y, a: T(x, y, a, 1, P("M-4 -3L3 -4L4.500 2L-2 4Z", "#4b2413", 1.2))
    cookie = P("M8 52C6 34 20 24 40 24C50 24 54 27 55 30C50 34 53 39 58 38C57 43 61 47 68 45C74 60 58 76 38 76C20 76 9 68 8 52Z", "#d99a50") + "".join(chip(*c) for c in ((22, 42, 0), (38, 34, 30), (34, 52, 60), (50, 54, 10), (20, 60, 40), (42, 68, 80), (58, 62, 20))) + E(66, 33, 1.6, 1.3, "#d99a50", 1) + E(63, 28, 1.1, 1, "#d99a50", 1)
    return E(60, 79, 52, 5, "#e8dcc0", 0) + P("M76 14H108L104 76Q92 80 80 76Z", "#e4f1f4") + P("M77.500 30Q92 34 106.500 30L103.700 74Q92 77.500 80.300 74Z", "#fffdf6", 1.4) + E(92, 14, 16, 4, "#f4fbfc", 2) + L("M83 40L85 66", "#d5e2e6", 2.4) + cookie
def syrniki():
    def cake(x, y): return P(f"M{x-25} {y}V{y+9}Q{x} {y+20} {x+25} {y+9}V{y}Z", "#f0d49a") + E(x, y, 25, 9, "#c9833a") + E(x-3, y-1, 17, 5, "#dd9f55", 0)
    return plate(77) + cake(36, 58) + cake(82, 58) + cake(59, 35) + P("M40 33C40 24 50 26 54 20C62 15 74 22 75 29C82 32 78 40 72 38C70 46 64 41 60 41C52 46 48 40 45 40C39 40 38 36 40 33Z", "#fffdf6", 1.8) + berry(55, 25, 4.4, "#d23a55") + berry(64, 24, 4.4, "#4a55a5") + berry(60, 31, 4.4, "#d23a55") + P("M66 19Q74 12 79 17Q74 22 66 19Z", "#6f9a45", 1.3)
def avena():
    stack = "".join(P(f"M14 {y}Q14 {y+10} 44 {y+11}T74 {y}Q74 {y-8} 44 {y-8}T14 {y}Z", c) for y, c in ((63, "#c98f4c"), (53, "#d9a661"), (43, "#c98f4c"), (33, "#e0b06c")))
    waffle = T(88, 42, 12, 1, P("M-17 -26H17Q20 -26 20 -23V25Q20 28 17 28H-17Q-20 28 -20 25V-23Q-20 -26 -17 -26Z", "#d8964a"), *[P(f"M{x} {y}h9v9h-9Z", "#b06d2b", 1.2) for x in (-15.5, -4.5, 6.5) for y in (-21, -9, 3, 15)])
    return plate(77) + waffle + stack + P("M36 27L46 23L55 27L45 32ZM36 27V31L45 36V32ZM55 27V31L45 36V32Z", "#ffe88f", 1.5) + P("M22 31Q26 34 25 42Q23 46 21 42Q20 36 22 31ZM62 33Q66 36 65 46Q63 50 61 46Q60 38 62 33Z", "#b4631c", 1.2)
def avellanas_rojos():
    s = plate(78) + slab(18, 38, 60, 0, [(9, "#a8324c"), (28, "#e3b06a")], "#efd39c") + "".join(E(24+i*7, 58+7*((i*3) % 4)/2, 1.4, 1.1, "#a9713a", 0) for i in range(8))
    for x, y, c in ((28, 33, "#b4243f"), (39, 29, "#4a55a5"), (50, 34, "#d23a55"), (61, 28, "#4a55a5"), (72, 33, "#b4243f"), (84, 28, "#d23a55"), (27, 44, "#d23a55"), (42, 43, "#4a55a5"), (58, 44, "#b4243f"), (71, 43, "#4a55a5")): s += berry(x, y, 4.2, c)
    s += "".join(P(f"M{x} {y}l5 -2 2 3 -5 2Z", "#fbeed0", 1) for x, y in ((33, 27), (45, 28), (55, 30), (66, 33), (77, 27)))
    return s + "".join(T(x, y, a, 1, P("M-6 0Q0 -5 6 0Q0 -2 -6 0Z", "#fffdf6", 1.1)) for x, y, a in ((37, 36, 20), (67, 26, -20), (80, 34, 30))) + hazelnut(104, 72, .85, 20)
def vino():
    slice_ = E(82, 20, 13, 13, "#f0922a") + E(82, 20, 10, 10, "#ffd48a", 0) + "".join(L(f"M82 20L{82+9.5*math.cos(i*math.pi/3):.1f} {20+9.5*math.sin(i*math.pi/3):.1f}", "#f0922a", 1.5) for i in range(6))
    star = T(26, 72, 0, 1, *[f'<g transform="rotate({i*45})">{P("M0 0C-3 -4 -2 -8 0 -11C2 -8 3 -4 0 0Z", "#8a4a22", 1.1)}</g>' for i in range(8)], E(0, 0, 2, 2, "#c98a4e", 1))
    return E(60, 80, 46, 5, "#e8dcc0", 0) + cinnamon(46, 20, -68, 1.1) + slice_ + L("M84 36C104 34 104 62 82 60", INK, 9) + L("M84 36C104 34 104 62 82 60", "#e4eef0", 4.6) + P("M32 22H86L82 74Q59 82 36 74Z", "#eef6f7") + P("M33.500 32Q59 38 84.500 32L81 72Q59 79 37 72Z", "#8c1630", 1.4) + E(59, 32, 25.5, 4.6, "#b32a45", 1.3) + L("M41 42L43 64", "#e08a9a", 2.8) + T(50, 32, 0, .8, E(0, 0, 9, 3, "#f0922a", 1.2)) + steam(58, 14) + star
def coquitos():
    def one(x, y, s=1):
        bits = "".join(L(f"M{-13+i*3.4:.1f} {4-8*((i*5) % 4)/2:.1f}l2 -4", "#d8b06a" if i % 2 else "#fff", 1.6) for i in range(9))
        return T(x, y, 0, s, P("M-19 10C-20 0 -10 -4 -8 -12C-5 -20 5 -20 8 -12C10 -4 20 0 19 10Z", "#fbeccb"), P("M-7.500 -12C-5 -21 5 -21 7.500 -12Q0 -8 -7.500 -12Z", "#d2924a", 1.4), bits, P("M-21 9L-15 18H15L21 9L16 12L11 8L6 12L0 8L-6 12L-11 8L-16 12Z", "#e98a86", 1.8))
    return plate(78) + one(34, 56) + one(86, 56) + one(60, 58, 1.05) + one(60, 26)
def gofres():
    heart = "M0 28C-14 22 -30 8 -28 -8C-26 -22 -8 -24 0 -12C8 -24 26 -22 28 -8C30 8 14 22 0 28Z"
    cells = "".join(P(f"M{x} {y}h8v7h-8Z", "#b3702d", 1.1) for x, y in ((-22, -12), (-11, -11), (3, -11), (14, -12), (-22, -2), (-11, -1), (3, -1), (14, -2), (-11, 9), (3, 9)))
    return plate(78) + T(38, 42, -10, .95, P(heart, "#dda052"), cells) + T(80, 46, 9, 1, P(heart, "#e5ac5c"), cells) + P("M70 28C72 20 82 22 84 15C92 18 98 24 95 32C90 40 74 39 70 28Z", "#fffdf6", 1.7) + berry(84, 20, 4.6, "#d23a55")
def zanahoria():
    carrot = T(60, 25, 24, 1, P("M-15 0C-13 -7 -2 -7 14 0C-2 7 -13 7 -15 0Z", "#ef8a2c", 1.8), L("M-7 -4v3M0 4v-3", "#b45c14", 1.3), P("M-14 0Q-24 -9 -26 -3Q-30 0 -25 2Q-23 8 -14 0Z", "#6f9a45", 1.5))
    s = plate(80) + P("M18 34V66C18 74 38 78 60 78S102 74 102 66V34Z", "#c67f3a") + P("M18 48Q60 62 102 48V55Q60 69 18 55Z", "#c5d58c", 1.7) + P("M18 34C18 24 38 18 60 18S102 24 102 34C102 42 97 48 93 42S84 42 82 47 73 52 70 46 60 46 57 51 47 50 45 45 35 44 32 47 18 44 18 34Z", "#d3e09c")
    s += E(60, 31, 33, 9, "#e2ebb4", 0) + "".join(E(x, y, 1.5, 1.2, "#ef8a2c", 0) for x, y in ((28, 62), (40, 68), (52, 71), (68, 72), (82, 66), (94, 61)))
    return s + "".join(P(f"M{x} {y}l4 -3 3 3 -4 3Z", c, 1.1) for x, y, c in ((30, 30, "#7f9a45"), (42, 36, "#9a5a7a"), (76, 36, "#7f9a45"), (86, 29, "#9a5a7a"), (40, 25, "#7f9a45"), (74, 24, "#7f9a45"))) + carrot
def bizcocho_avellanas():
    s = plate(78) + P("M12 72V42C8 24 26 22 38 22H88C106 22 112 32 108 44V72Q60 78 12 72Z", "#c58a4c") + P("M12 42C8 24 26 22 38 22H88C106 22 112 32 108 44Q60 34 12 42Z", "#9a5c28", 2) + L("M38 29Q58 24 84 30M52 33Q64 29 76 32", "#e0b27a", 2)
    return s + "".join(E(x, y, 3, 2.3, "#f0d2a2", 1.1) for x, y in ((24, 54), (38, 63), (52, 52), (66, 64), (80, 53), (95, 62))) + hazelnut(44, 19, 1, -12) + hazelnut(61, 16, 1.1, 5) + hazelnut(78, 19, 1, 18) + P("M92 24Q100 8 112 14Q108 26 92 24Z", "#6f9a45", 1.5) + L("M94 23Q102 18 109 15", "#3f6428", 1.2)
def banana_bread():
    banana = T(56, 21, -8, 1, P("M-34 -6C-20 12 16 14 34 -6L37 -11L32 -12C18 0 -14 0 -29 -10L-34 -12Z", "#fbd84c"), L("M-26 -4C-10 7 12 7 28 -4", "#c99a1c", 1.4), P("M-34 -6L-37 -10L-34 -12L-31 -9Z", "#6b4416", 1.1))
    cut = P("M70 74V42C66 26 82 26 92 28C108 26 116 32 111 44V74Q90 78 70 74Z", "#f0cf8e") + "".join(E(x, y, 2, 1.7, "#5a2f16", 0) for x, y in ((80, 44), (96, 40), (102, 54), (86, 58), (78, 68), (98, 68)))
    return plate(79) + P("M10 72V44C6 30 22 28 34 28H92V74Q50 78 10 72Z", "#b97a38") + P("M10 44C6 30 22 28 34 28H92V42Q50 34 10 44Z", "#8d5222", 1.8) + cut + banana + "".join(E(x, y, 1.8, 1.5, "#5a2f16", 0) for x, y in ((22, 58), (36, 64), (50, 54), (60, 68)))
def barritas():
    def bar(x, y, nuts):
        s = P(f"M{x} {y+7}L{x+62} {y+7}L{x+76} {y-3}V{y+9}L{x+62} {y+19}H{x}Z", "#c98f4c") + L(f"M{x+62} {y+7}V{y+19}") + P(f"M{x} {y+7}V{y}L{x+14} {y-10}H{x+76}V{y-3}L{x+62} {y+7}q-4 5 -8 0t-9 0 -9 0 -9 0 -9 0 -9 0Z", "#5a2f16", 2) + L(f"M{x+8} {y}H{x+60}", "#8a5230", 2)
        s += "".join(E(x+8+i*11, y+13, 2.3, 1.7, "#f3dcae", .9) for i in range(5))
        return s + ("".join(T(x+16+i*13, y-4+(i % 2)*4, i*50, 1, E(0, 0, 4.2, 2.6, "#e9b565", 1.2), L("M-3 0H3", "#a8692f", .9)) for i in range(5)) + "".join(T(x+23+i*14, y-3-(i % 2)*3, 40, 1, E(0, 0, 2.8, 1.5, "#7f9a45", 1)) for i in range(4)) if nuts else "")
    return plate(78) + bar(24, 55, 0) + bar(18, 37, 0) + bar(23, 19, 1)
def trufas():
    def one(x, y, r=15): return E(x, y, r, r*.93, "#4b2413") + L(f"M{x-r*.6:g} {y-r*.35:g}Q{x-r*.3:g} {y-r*.7:g} {x+r*.1:g} {y-r*.7:g}", "#91603e", 2.4) + "".join(E(x+r*.6*math.sin(i*2.2+x), y+r*.45*math.cos(i*1.9), 1.7, 1.3, "#e3b87c", .8) for i in range(6))
    cut = E(84, 60, 17, 16, "#4b2413") + E(84, 60, 13.6, 12.8, "#ecc98e", 1.2) + hazelnut(84, 61, .95)
    return plate(79) + one(32, 60) + one(44, 35) + one(72, 34) + one(57, 62) + cut + T(97, 30, 25, .9, P("M0 0h5v5h-5Z", "#fff", 1)) + T(17, 40, 10, .7, P("M0 0h5v5h-5Z", "#fff", 1)) + T(58, 15, 40, .8, P("M0 0h5v5h-5Z", "#fff", 1))
def magdalenas():
    def one(x, y, s, c="#6b3a1c"):
        return T(x, y, 0, s, P("M-21 4L-15 27H15L21 4Z", "#f3e3b8"), L("M-13 8L-10 25M-4.500 8L-3.500 26M4.500 8L3.500 26M13 8L10 25", "#b99a5e", 1.5), P("M-24 5C-27 -4 -18 -8 -15 -12C-8 -21 8 -21 15 -12C18 -8 27 -4 24 5Q0 11 -24 5Z", c), L("M-14 -8Q-8 -15 0 -15", "#a8693e", 2.4), P("M-5 -13C-8 -20 0 -22 1 -19C6 -22 10 -16 6 -12Q0 -9 -5 -13Z", "#d9a765", 1.5), L("M0 -18V-11", "#8a5a24", 1.1))
    return plate(79) + one(28, 48, .95) + one(92, 48, .95) + one(60, 46, 1.12, "#5a2e14")
def tres_leches():
    s = plate(78) + P("M10 72Q8 64 24 66H92Q114 64 110 73Q104 81 60 80T10 72Z", "#fffaf0", 1.6) + slab(16, 34, 56, 0, [(10, "#fffdf6"), (4, "#c07a30"), (24, "#f3d999")], "#fffdf6")
    s += "".join(E(22+i*7, 53+6*((i*3) % 4)/2, 1.3, 1, "#d2a656", 0) for i in range(7)) + "".join(E(28+i*5.5, 29-2.4*(i % 3), 1.2, .8, "#a5602c", 0) for i in range(10))
    s += P("M42 28C40 20 50 20 52 13C60 15 66 21 62 28C56 33 46 33 42 28Z", "#fff", 1.7) + berry(53, 14, 4.2, "#d23a55")
    return s + P("M95 28H107V36C113 40 112 46 112 50V74Q101 78 90 74V50C90 46 89 40 95 36Z", "#e9f3f5", 2) + P("M90.500 50Q101 54 111.500 50V73Q101 76.500 90.500 73Z", "#fffdf6", 1.2) + P("M94 23H108V29H94Z", "#5b8fb0", 1.8)

DRAWINGS = {
    "galletas-de-avena": galletas, "tiramisu-con-nata": tiramisu, "natillas-con-galleta-maria": natillas, "tarta-de-santiago": santiago,
    "arnadi-de-calabaza-y-boniato": arnadi, "cookies-americanas": cookies, "syrniki-de-requeson": syrniki, "tortitas-de-avena-o-gofres": avena,
    "bizcocho-de-avellanas-y-frutos-rojos": avellanas_rojos, "vino-caliente-especiado": vino, "coquitos-con-almibar": coquitos, "gofres-clasicos": gofres,
    "pastel-de-zanahoria-con-pistachos": zanahoria, "bizcocho-de-avellanas": bizcocho_avellanas, "banana-bread": banana_bread,
    "barritas-de-proteina-y-cacahuete": barritas, "trufas-de-platano-y-avellana": trufas, "magdalenas-de-cacao-y-yogur": magdalenas, "tarta-tres-leches": tres_leches,
}

if __name__ == "__main__":
    for name, draw in DRAWINGS.items():
        with open(os.path.join(OUT, name + ".svg"), "w") as file:
            file.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 120 94" stroke-linecap="round" stroke-linejoin="round">{draw()}</svg>')
