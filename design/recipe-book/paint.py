"""Paints the recipe book: its paper, the stains of the kitchen (only their
shape: the website gives them the colour of an ingredient) and pretty tape.
    python3 design/recipe-book/paint.py [picture...]
"""
import importlib.util, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("crank", os.path.join(HERE, "../crank/paint.py"))
crank = importlib.util.module_from_spec(spec); spec.loader.exec_module(crank)
jar, stroke, dot, at = crank.jar, crank.stroke, crank.dot, crank.at
OUT = os.path.join(HERE, "../../src/assets/images/recipe-book")
PIXELS = {"paper": (900, 1100), **{name: (600, 600) for name in ("ring", "splash", "blot", "smear", "grease", "powder")}}

def pixels(name):
    w, h = PIXELS[name]
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "p.png")
        subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile", "--default-background-color=00000000", "--hide-scrollbars", "--force-device-scale-factor=1",
                        f"--window-size={w},{h}", f"--screenshot={png}", f"file://{HERE}/stains.html#{name}"], check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=90)
        subprocess.run(["magick", png, "-quality", "80", os.path.join(OUT, name + ".webp")], check=True)

W, H = 190, 46
def strip(fill, pattern):
    """Translucent, with the ends cut with pinking shears"""
    ends = "M4 4H186" + "".join(f"L{180 if i % 2 == 0 else 186} {4+(i+1)*38/8:.1f}" for i in range(8)) + "H4" + "".join(f"L{10 if i % 2 == 0 else 4} {42-(i+1)*38/8:.1f}" for i in range(8)) + "Z"
    return lambda: f'<clipPath id="tape"><path d="{ends}"/></clipPath><g clip-path="url(#tape)" opacity=".9"><rect width="{W}" height="{H}" fill="{fill}"/>{pattern()}<rect y="4" width="{W}" height="5" fill="#fff" opacity=".28"/><rect y="38" width="{W}" height="4" fill="#3b2314" opacity=".13"/></g>'
def leaves():
    return "".join(at(20+i*26, 30 if i % 2 else 18, 60 if i % 2 else 120, .5, f'<path d="M0 2C-14 -6 -13 -22 0 -33C13 -22 14 -6 0 2Z" fill="{c}"/>', stroke("M0 8V-28", "#f4efcf", 2)) for i, c in enumerate(["#55793f", "#7d9a4a"]*4))
def toadstools():
    return "".join(at(20+i*30, 33 if i % 2 else 29, -8 if i % 2 else 9, 1, '<path d="M-3.500 0Q-2 -8 -2.500 -11H2.500Q2 -8 3.500 0Z" fill="#fff6dc"/><path d="M-10 -10C-9 -23 9 -23 10 -10Q0 -7 -10 -10Z" fill="#c33a2c"/><circle cx="-4" cy="-14" r="1.900" fill="#fff6dc"/><circle cx="3.500" cy="-16" r="1.700" fill="#fff6dc"/><circle cx="5.500" cy="-11.500" r="1.300" fill="#fff6dc"/>') for i in range(6))
def flowers():
    daisy = "".join(f'<ellipse cy="-5" rx="2.600" ry="4" fill="#fffaf0" transform="rotate({a})"/>' for a in range(0, 360, 60)) + '<circle r="2.600" fill="#f0b02e"/>'
    return "".join(at(16+i*23, 31 if i % 2 else 16, i*17, 1, daisy) for i in range(8)) + "".join(f'<circle cx="{27+i*23}" cy="{14 if i % 2 == 0 else 33}" r="1.600" fill="#dff0ee"/>' for i in range(7))
def gingham():
    return "".join(f'<rect x="{x}" width="9" height="{H}" fill="#b9702a" opacity=".38"/>' for x in range(6, W, 18)) + "".join(f'<rect y="{y}" width="{W}" height="8" fill="#b9702a" opacity=".38"/>' for y in (6, 22, 38))

TAPES = {"tape-leaves": strip("#dfe3b4", leaves), "tape-toadstools": strip("#f3d9bd", toadstools), "tape-flowers": strip("#6aa3a8", flowers), "tape-gingham": strip("#f4d48c", gingham)}

def paint(name):
    if name in PIXELS: pixels(name)
    else: jar.render(name, TAPES[name], 0, 0, W, H, OUT, 2)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(paint, sys.argv[1:] or [*PIXELS, *TAPES]))
