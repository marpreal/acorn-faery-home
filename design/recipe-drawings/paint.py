"""A pen and watercolour brush for flat SVG drawings. The crockery of the pantry sign
is painted with it (design/pantry-sign/paint.py). Needs numpy, scipy, pillow and Chrome.

The pictures of the recipes are made by paintings.py.
"""
import os, re, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.abspath(__file__))
S = 6                         # pixels for each unit of the icons while painting
IW, IH = 120, 94              # size of an icon
COLS = 9

SEPIA = np.array([72, 47, 32]) / 255

def passes(names, folder="icons"):
    """Chrome draws every icon four times: colour, pen lines, shadows and outline"""
    def attr(tag, name): m = re.search(rf'\s{name}="([^"]*)"', tag); return m and m[1]
    def put(tag, **new):
        for key, value in new.items():
            key = key.replace("_", "-"); tag = re.sub(rf'\s{key}="[^"]*"', "", tag); tag = re.sub(r"(/?>)$", rf' {key}="{value}"\1', tag, count=1)
        return tag
    def redraw(svg, kind):
        def one(m):
            if re.search(r'fill="#(e6d3ae|e8dcc0)" .*stroke-width="0"', m[0]): return ""    # their old flat shadows
            tag = m[0]; fill = attr(tag, "fill"); stroke = attr(tag, "stroke"); width = float(attr(tag, "stroke-width") or 1)
            open_ = fill == "none"; ink = stroke and len(stroke) == 7 and all(int(stroke[i:i+2], 16) < 0x60 for i in (1, 3, 5))
            if kind == "colour": return put(tag, stroke_width=0) if (not open_ or ink) else put(tag, stroke_width=width*.8)
            if kind == "alpha": return put(tag, fill="none" if open_ else "#000", stroke="#000", stroke_width=width*.4)
            if kind == "ink":
                if open_ and width >= 4 and ink: return put(tag, stroke="#000", stroke_width=width*.76)    # handles: a thick line under a light one
                if open_ and width >= 2.8 and not ink: return put(tag, stroke="#fff")
                line = .28 + width*.24
                return put(tag, fill="none" if open_ else "#fff", stroke="#000" if ink else ("#999" if open_ else "none"), stroke_width=line if ink else width*.35)
            if open_: return put(tag, stroke="none")
            return put(tag, fill="#fff", stroke="none", filter="url(#form)")
        svg = re.sub(r"<(path|ellipse|circle|rect)\b[^>]*>", one, svg)
        return svg.replace("<svg ", f'<svg width="{IW*S}" height="{IH*S}" ', 1)
    form = '''<svg width="0" height="0" style="position:absolute"><filter id="form" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="erode" radius=".01"/><feOffset dx="-4" dy="-5"/><feGaussianBlur stdDeviation="3.4" result="lit"/>
      <feFlood flood-color="#000"/><feComposite in2="lit" operator="out"/><feComposite in2="SourceAlpha" operator="in" result="dark"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dark"/></feMerge></filter></svg>'''
    svgs = [open(os.path.join(HERE, folder, n + ".svg")).read() for n in names]
    rows = -(-len(names)//COLS); out = {}
    def shoot(kind):
        with tempfile.TemporaryDirectory() as tmp:
            page, png = f"{tmp}/p.html", f"{tmp}/p.png"
            cells = "".join(redraw(s, kind) for s in svgs)
            open(page, "w").write(f"<style>body{{margin:0;width:{COLS*IW*S}px;font-size:0;overflow:hidden}}svg{{vertical-align:top}}</style>{form if kind == 'shade' else ''}{cells}")
            subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}/profile", "--hide-scrollbars", f"--window-size={COLS*IW*S},{rows*IH*S}", f"--screenshot={png}", f"file://{page}"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=100)
            return np.asarray(Image.open(png).convert("RGB"), dtype=np.float32) / 255
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as pool: sheets = dict(zip(("colour", "ink", "shade", "alpha"), pool.map(shoot, ("colour", "ink", "shade", "alpha"))))
    return [{k: v[(i//COLS)*IH*S:(i//COLS+1)*IH*S, (i % COLS)*IW*S:(i % COLS+1)*IW*S].copy() for k, v in sheets.items()} for i in range(len(names))]

def noise(rnd, shape, size, octaves=3):
    """Soft blotches between 0 and 1, size in pixels"""
    total = np.zeros(shape, np.float32); weight = 1
    for _ in range(octaves):
        gh, gw = int(shape[0]/size)+4, int(shape[1]/size)+4
        grid = np.asarray(Image.fromarray(rnd.random((gh, gw)).astype(np.float32)).resize((int(gw*size), int(gh*size)), Image.BICUBIC))
        total += weight*grid[:shape[0], :shape[1]]; weight *= .5; size = max(2, size/2)
    lo, hi = np.percentile(total, [2, 98]); return np.clip((total-lo)/(hi-lo), 0, 1)

def warp(a, dx, dy):
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    pick = lambda c: map_coordinates(c, [y+dy, x+dx], order=1, mode="nearest")
    return pick(a) if a.ndim == 2 else np.dstack([pick(a[..., i]) for i in range(3)])

def paint_food(layers, rnd):
    """Returns pigment (1 is bare paper), alpha"""
    shape = layers["ink"].shape[:2]; n = lambda size, o=3: noise(rnd, shape, size, o)
    dx, dy = (n(70)-.5)*7 + (n(14, 1)-.5)*2.4, (n(70)-.5)*7 + (n(14, 1)-.5)*2.4
    colour, ink, shade, alpha = (warp(layers[k], dx, dy) for k in ("colour", "ink", "shade", "alpha"))
    ink, shade, alpha = 1-ink[..., 0], 1-shade[..., 0], 1-alpha[..., 0]
    shade = gaussian_filter(shade, 3)*alpha
    # the wash spreads a little beyond, or short of, the pen
    colour = warp(gaussian_filter(colour, (2, 2, 0)), (n(40)-.5)*9, (n(40)-.5)*9)
    grey = colour.mean(2, keepdims=True); colour = grey + (colour-grey)*.96
    pigment = (1-colour)
    edges = gaussian_filter(ink, 7); edges = edges/(edges.max()+1e-6)
    strength = .56 + .42*n(90) + .2*(n(22)-.5) + .34*edges
    strength *= 1 - .45*np.clip((n(48)-.72)*4, 0, 1)*(1-shade)             # lights left almost dry
    pigment = pigment*strength[..., None]
    warm, cool = n(110), n(80)
    pigment += (np.clip(warm-.55, 0, 1)*.24*alpha)[..., None]*np.array([.0, .28, .75])
    pigment += (np.clip(cool-.6, 0, 1)*.22*alpha)[..., None]*np.array([.6, .42, .1])
    pigment += (shade*(.30+.2*n(30)))[..., None]*np.array([.52, .72, .78])    # umber shadows
    pigment *= (1 + .16*(rnd.random(shape)-.5) + .16*(n(5, 1)-.5))[..., None]  # grain of the paper
    paper = np.clip(1-pigment, 0, 1)
    # pen: thin sepia, broken here and there, with a second loose line
    loose = warp(ink, (n(60)-.5)*11, (n(60)-.5)*11)
    y, x = np.mgrid[0:shape[0], 0:shape[1]]
    hatch = np.clip(np.sin((x+y*1.15+dx*3+(n(50)-.5)*22)/2.25)*2.2-1.05, 0, 1)*np.clip((shade-.42)*3.2, 0, 1)*(n(16)*.8+.2)
    pen = np.clip(ink*(.5+.6*n(26)) + loose*.26*n(40) + hatch*.5, 0, .95)
    return paper*(1-pen[..., None]) + SEPIA*pen[..., None], alpha, pen
