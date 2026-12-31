"""Paints the crockery of the pantry sign, with the brush of the recipe drawings.

    python3 design/pantry-sign/paint.py      needs numpy, scipy, pillow and Chrome
"""
import math, os, sys, tempfile, zlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../recipe-drawings"))
import dulces, paint
from dulces import E, L, P, T, INK
OUT = os.path.join(HERE, "../../src/assets/images/pantry")

def hook(x=60): return L(f"M{x} -2V3C{x} 7 {x+6} 7 {x+6} 3", INK, 2.6)
def sprig(x, y, s=1, c="#b8455a"):
    leaves = "".join(T(0, 0, a, 1, P("M0 -3C-3 -6 -2 -10 0 -12C2 -10 3 -6 0 -3Z", "#7d9a4c", .9)) for a in (60, 120, 240, 300))
    petals = "".join(T(0, 0, a, 1, E(0, -3.4, 2.5, 3, c, .8)) for a in range(0, 360, 72))
    return T(x, y, 0, s, leaves, petals, E(0, 0, 1.8, 1.8, "#eac04c", .7))

def spoon(): return hook() + P("M57.500 8Q60 4 62.500 8L63 54H57Z", "#c99355") + P("M60 50C73 52 74 74 68 82Q60 89 52 82C46 74 47 52 60 50Z", "#c08748") + E(60, 69, 8, 11.500, "#a87038", 1.2) + L("M59 14V46", "#e3ba80", 1.4)
def pan():
    return hook() + P("M56.500 6H63.500L64.500 36H55.500Z", "#4d423b") + E(60, 9.500, 1.600, 2.200, "#efe0bd", 1) + P("M53 32H67L70 42H50Z", "#5a4d44", 1.8) + E(60, 61, 28, 27, "#b5622f") + E(60, 61, 22.500, 21.500, "#d58a52", 1.6) + L("M44 54Q48 45 58 43", "#f7d3ab", 3)
def whisk():
    wires = "".join(L(f"M60 38C{60-w} 50 {60-w} 86 60 86C{60+w} 86 {60+w} 50 60 38Z", INK, 1.7) for w in (4, 12, 21))
    return hook() + wires + P("M57 6Q60 3 63 6L64.500 38Q60 41 55.500 38Z", "#8e5a34") + P("M55 33H65V39H55Z", "#d9b565", 1.5) + L("M59 11L58.500 29", "#c58d5e", 1.5)
def cup():
    return hook(56) + L("M52 26C44 6 80 0 82 30", INK, 8) + L("M52 26C44 6 80 0 82 30", "#fdf8ea", 4) + T(62, 48, -72, 1, P("M-24 -20H24C24 4 14 22 0 22S-24 4 -24 -20Z", "#fdf8ea"), E(0, -20, 24, 6, "#efe4cb", 2), P("M-10 21H10L12 26H-12Z", "#fdf8ea", 1.6), L("M-22 -8Q0 0 22 -8", "#5f86ac", 2.2)) + sprig(66, 50, .95)
def ladle():
    return hook() + P("M58 8Q60 4 62 8L63 60H58Z", "#8f9aa0") + P("M38 60H78C78 78 70 87 58 87S38 78 38 60Z", "#9aa7ad") + E(58, 60, 20, 5, "#c9d3d6", 1.8) + L("M44 70Q47 80 55 82", "#eef4f5", 2.6)
def saucepan():
    return hook() + P("M57 6H63L64 40H56Z", "#6d4a30") + E(60, 9, 1.400, 2, "#efe0bd", 1) + P("M38 40H82V74Q82 84 72 84H48Q38 84 38 74Z", "#6f98a0") + P("M35 37H85V44H35Z", "#86adb3", 1.8) + L("M45 52V72", "#cfe3e5", 3) + sprig(62, 64, 1, "#fbf1d8")

def teapot():
    return P("M88 48C102 48 106 38 104 28L112 25C116 44 108 66 90 70Z", "#fdf8ea") + L("M34 42C10 32 8 70 36 70", INK, 8.500) + L("M34 42C10 32 8 70 36 70", "#fdf8ea", 4.400) + P("M60 26C86 26 96 42 94 58C92 76 80 84 60 84S28 76 26 58C24 42 34 26 60 26Z", "#fdf8ea") + P("M42 29Q44 18 60 18T78 29Q60 35 42 29Z", "#fdf8ea", 2) + E(60, 14, 5, 4.500, "#5f86ac", 1.8) + P("M42 83H78L81 88H39Z", "#dfe6e6", 1.8) + L("M29 46Q60 54 91 46", "#5f86ac", 2.400) + sprig(60, 66, 1.35) + sprig(40, 64, .8, "#6e86b8") + sprig(80, 64, .8, "#6e86b8")
def plate():
    rim = "".join(T(60, 46, a, 1, P("M0 -34C-3.500 -36 -3.500 -39 0 -40.500C3.500 -39 3.500 -36 0 -34Z", "#5f86ac", .7)) for a in range(0, 360, 20))
    return E(60, 46, 43, 42, "#fdf8ea") + rim + E(60, 46, 30, 29, "#fffdf6", 1.4) + sprig(60, 46, 1.9) + sprig(47, 58, .9, "#6e86b8") + sprig(73, 58, .9, "#6e86b8") + sprig(60, 29, .8, "#e0a63c")
def honey():
    return P("M38 26H82V32C96 40 98 76 82 88H38C22 76 24 40 38 32Z", "#c98a3f") + E(60, 26, 23, 6, "#e9b04a", 2) + P("M38 27C40 44 46 44 47 34Q50 30 53 36C54 52 61 52 62 36Q66 30 70 32C78 32 82 32 82 27Z", "#f0b93c", 1.500) + L("M74 20L92 -1", INK, 5.500) + L("M74 20L92 -1", "#b87b41", 2.800) + P("M36 54H84V72H36Z", "#f8ecd0", 1.6) + f'<text x="60" y="68" text-anchor="middle" font-family="Pirata One, Georgia, serif" font-weight="700" font-size="15" fill="{INK}">honey</text>' + L("M31 50Q29 62 34 74", "#eabf7e", 2.8)
def cups():
    def one(y, c, f): return L(f"M80 {y+8}C98 {y+4} 96 {y+26} 76 {y+24}", INK, 7) + L(f"M80 {y+8}C98 {y+4} 96 {y+26} 76 {y+24}", "#fdf8ea", 3.400) + P(f"M34 {y}H82C82 {y+20} 74 {y+32} 58 {y+32}S34 {y+20} 34 {y}Z", "#fdf8ea") + E(58, y, 24, 5, "#efe4cb", 1.8) + L(f"M36 {y+9}Q58 {y+15} 80 {y+9}", c, 2.200) + sprig(58, y+20, .8, f)
    return one(48, "#5f86ac", "#b8455a") + one(18, "#b8455a", "#6e86b8") + E(58, 83, 38, 5.500, "#fdf8ea")

THINGS = {f.__name__: f for f in (spoon, pan, whisk, cup, ladle, saucepan, teapot, plate, honey, cups)}
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, draw in THINGS.items():
            open(os.path.join(tmp, name + ".svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 120 94" stroke-linecap="round" stroke-linejoin="round">{draw()}</svg>')
        layers = paint.passes(list(THINGS), tmp)
    for name, layer in zip(THINGS, layers):
        paper, alpha, _ = paint.paint_food(layer, np.random.default_rng(zlib.crc32(name.encode())))
        img = Image.fromarray((np.clip(np.dstack([paper, alpha]), 0, 1)*255).round().astype(np.uint8), "RGBA")
        box = img.getchannel("A").point(lambda v: 255*(v > 20)).getbbox(); img = img.crop(box)
        img = img.resize((round(img.width*.5), round(img.height*.5)), Image.LANCZOS)
        img.save(os.path.join(OUT, name + ".webp"), quality=84, method=6); print(name, img.size)
