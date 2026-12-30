"""Cuts the crank out of the cuckoo frame, so that it can turn, and paints what
its turns bring: leaves, butterflies, snow, stars and the mouse with the note.
    python3 design/crank/paint.py          paints everything
    python3 design/crank/paint.py --cut    also cuts the crank (only works once)
"""
import importlib.util, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("houses", os.path.join(HERE, "../houses/paint.py"))
houses = importlib.util.module_from_spec(spec); spec.loader.exec_module(houses)
jar = houses.jar
INK, stroke, shape, at, dot = jar.INK, jar.stroke, jar.shape, jar.at, houses.dot
IMAGES = os.path.join(HERE, "../../src/assets/images")
OUT = os.path.join(IMAGES, "crank")

def cut():
    frame = os.path.join(IMAGES, "container07.png")
    arm = "polygon 1228,350 1252,350 1252,362 1262,400 1262,470 1233,470 1233,441 1228,441"
    handle = "polygon 1228,310 1439,310 1439,400 1251,400 1251,361 1228,361"
    def piece(area, name, box):
        subprocess.run(["magick", frame, "(", "-size", "1440x897", "xc:black", "-fill", "white", "-draw", area, ")", "(", "-clone", "0", "-alpha", "extract", "-clone", "1", "-compose", "multiply", "-composite", ")",
                        "-delete", "1", "-alpha", "off", "-compose", "copy_opacity", "-composite", "-crop", box, "+repage", os.path.join(OUT, name)], check=True)
    piece(arm, "arm.png", "40x130+1226+345")
    piece(handle, "handle.png", "214x95+1226+310")
    subprocess.run(["magick", frame, "(", "-size", "1440x897", "xc:white", "-fill", "black", "-draw", arm, "-draw", handle, ")", "(", "-clone", "0", "-alpha", "extract", "-clone", "1", "-compose", "multiply", "-composite", ")",
                    "-delete", "1", "-alpha", "off", "-compose", "copy_opacity", "-composite", frame], check=True)

def oak_leaf(a, b):
    d = "M0 2C-5 -3 -12 -2 -11 -8C-17 -10 -16 -17 -10 -18C-14 -24 -9 -30 -4 -27C-4 -34 4 -34 4 -27C9 -30 14 -24 10 -18C16 -17 17 -10 11 -8C12 -2 5 -3 0 2Z"
    return lambda: shape(d, a, 1.8) + f'<path d="M0 2C5 -3 12 -2 11 -8C17 -10 16 -17 10 -18C14 -24 9 -30 4 -27C4 -31 2 -32 0 -32Z" fill="{b}" opacity=".6"/>' + stroke("M0 8V-26M0 -8L-7 -13M0 -8L7 -13M0 -16L-6 -21M0 -16L6 -21", INK, 1.3, .8)
def beech_leaf(a, b):
    return lambda: shape("M0 2C-14 -6 -13 -22 0 -33C13 -22 14 -6 0 2Z", a, 1.8) + f'<path d="M0 2C14 -6 13 -22 0 -33Z" fill="{b}" opacity=".6"/>' + stroke("M0 9V-29M0 -4L-8 -10M0 -4L8 -10M0 -12L-8 -18M0 -12L8 -18M0 -20L-5 -25M0 -20L5 -25", INK, 1.2, .75)
def butterfly(a, b):
    wing = shape("M1 -2C6 -20 22 -24 24 -15C25 -7 14 0 2 1Z", a, 1.7) + shape("M2 1C12 0 19 5 16 12C12 18 4 12 1 4Z", b, 1.7) + dot(16.500, -13, 2.6, "#fff3cf", 1) + dot(11, 7, 1.8, "#fff3cf", 1) + stroke("M4 -3L14 -9", INK, 1, .6)
    return lambda: wing + f'<g transform="scale(-1 1)">{wing}</g>' + stroke("M0 -6Q-2 -13 -6 -15M0 -6Q2 -13 6 -15", INK, 1.2) + shape("M0 -8C3 -5 2 6 0 11C-2 6 -3 -5 0 -8Z", "#6b3a18", 1.4)
def snowflake():
    arm = "M0 0V-17M0 -7L-5 -12M0 -7L5 -12M0 -12L-3 -16M0 -12L3 -16"
    ray = stroke(arm, "#6fa3bd", 4, .55) + stroke(arm, "#f6fcff", 2.2)
    return "".join(f'<g transform="rotate({i*60})">{ray}</g>' for i in range(6))
def note():
    paper = "M14 62Q60 55 122 60T232 58Q237 110 232 152T234 208Q180 214 120 209T12 210Q7 160 12 128T14 62Z"
    s = houses.mouse(122, 74, 1.75, "#a8443a")
    s += shape(paper, "url(#paper)", 3.2) + stroke("M24 72Q70 66 122 70T222 69M22 200Q80 204 122 200T223 199", "#b98d48", 1.6, .7)
    s += "".join(f'<ellipse cx="{x}" cy="61" rx="6.500" ry="5" fill="#f0b9a2" stroke="{INK}" stroke-width="2"/>' for x in (98, 146))
    s += at(28, 203, -40, .75, jar.oak(0, 0, 0)) + at(32, 206, 38, .7, jar.oak(0, 0, 0)) + jar.nut(27, 206, 6) + jar.flower(219, 201, .62)
    return s

LEAF = (-20, -38, 40, 50)
WINGS = (-28, -28, 56, 50)
PICTURES = {
    "leaf-red": (oak_leaf("#c8472b", "#8e2418"), *LEAF), "leaf-orange": (oak_leaf("#e08a2c", "#b85a17"), *LEAF),
    "leaf-gold": (beech_leaf("#e9b53c", "#c08320"), *LEAF), "leaf-green": (beech_leaf("#8c9a3e", "#5f7429"), *LEAF),
    "butterfly-blue": (butterfly("#5fa9bd", "#2f6d8c"), *WINGS), "butterfly-gold": (butterfly("#f0b13c", "#cf6d2a"), *WINGS),
    "snowflake": (snowflake, -21, -21, 42, 42), "star": (lambda: jar.star(0, 0, 14), -17, -17, 34, 34),
    "note": (note, 0, -8, 246, 228),
}

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if "--cut" in sys.argv: cut()
    names = [n for n in sys.argv[1:] if n in PICTURES] or list(PICTURES)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda n: jar.render(n, *PICTURES[n], OUT, 3 if n == "note" else 2), names))
