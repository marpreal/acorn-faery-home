"""Repaints the little icons of the recipes (icons/*.svg) as pen and watercolour
vignettes, each with one of Beatrix Potter's own animals looking on.

    python3 design/recipe-drawings/paint.py [name...]      needs numpy, scipy, pillow and Chrome

The animals (potter/) come from the Project Gutenberg editions of Peter Rabbit
(14838), Squirrel Nutkin (14872) and The Tailor of Gloucester (14868), all in the
public domain.
"""
import glob, os, re, subprocess, sys, tempfile, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/recipe-drawings")
S = 6                         # pixels for each unit of the icons while painting
IW, IH = 120, 94              # size of an icon
W, H = 168, 122               # size of a vignette
FINAL = (518, 376)
COLS = 9

# file: outline of the animal (in 0..1 of the picture), its height and the x of its
# middle in the vignette, its feet, and where the food goes: x, y, scale
ANIMALS = {
    "mouse": ("tailor24", [(.075,.30),(.09,.05),(.94,.05),(.94,.35),(.86,.66),(.62,.80),(.5,.89),(.075,.86)], 92, 45, 112, (62, 27, .86)),
    "squirrels": ("nutkin35", [(.02,.02),(.98,.02),(.98,.72),(.9,.74),(.8,.62),(.6,.56),(.3,.56),(.14,.62),(.05,.6)], 60, 84, None, (30, 30, .9)),
    "peter": ("peter11", [(.77,.37),(.87,.37),(.99,.45),(.99,1),(.71,1),(.685,.80),(.715,.72),(.745,.66),(.73,.56)], 76, 27, 112, (48, 21, .97)),
    "nutkin": ("nutkin36", [(.02,.02),(.66,.02),(.66,.3),(.75,.2),(1,.1),(1,.99),(.02,.99)], 100, 48, 115, (66, 33, .82)),
    "gentleman": ("tailor27", [(.09,.1),(.1,.06),(.955,.06),(.95,.3),(.85,.62),(.93,.7),(.93,.85),(.2,.86),(.1,.6)], 88, 44, 111, (62, 27, .86)),
    "rabbit": ("peter43", [(.365,.12),(.485,.12),(.52,.3),(.60,.5),(.66,.73),(.6,.765),(.36,.765),(.31,.55),(.325,.33)], 88, 25, 112, (47, 21, .97)),
    "family": ("peter11", [(.02,0),(.5,0),(.6,.3),(.68,.42),(.68,.66),(.655,.7),(.64,.9),(.5,.93),(.02,.82)], 98, 40, 113, (64, 33, .84)),
    "nutters": ("nutkin39", [(.02,.02),(.98,.02),(.98,.98),(.02,.98)], 66, 47, 112, (66, 22, .84)),
}
# The squirrels sit behind the dish, so they need a low one
LOW = {"bizcocho-de-chocolate-negro", "champinones-rellenos-de-almogrote", "coca-valenciana", "dorayakis", "empanada-de-trigo-con-pisto", "madeleines-clasicas-francesas",
       "masa-de-pizza", "mustikkapiirakka", "pan-naan-vegano", "pb-j-baked-oats", "tarta-de-frutos-rojos-con-crumble", "tarta-de-manzana-y-yogur"}
ORDER = [name for name in ANIMALS if name != "squirrels"]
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

def animal(name, feet=None):
    file, outline, height, cx, ground, _ = ANIMALS[name]; feet = feet or ground
    img = Image.open(os.path.join(HERE, "potter", file + ".jpg")).convert("RGB"); w, h = img.size
    mask = Image.new("L", img.size, 0); ImageDraw.Draw(mask).polygon([(x*w, y*h) for x, y in outline], fill=255)
    a = np.asarray(img, np.float32)/255; m = gaussian_filter(np.asarray(mask, np.float32)/255, w/110)
    white = np.array([np.percentile(a[..., i][m > .9], 96) for i in range(3)])
    ink = (1-np.clip(a/white, 0, 1))
    ink *= np.clip((ink.max(2)-.035)/.07, 0, 1)[..., None]*m[..., None]
    ys, xs = np.where((ink.max(2) > .12) & (m > .5)); ink = ink[ys.min():ys.max()+1, xs.min():xs.max()+1]
    hh = round(height*S); ww = round(hh*ink.shape[1]/ink.shape[0])
    ink = np.dstack([np.asarray(Image.fromarray(ink[..., i]).resize((ww, hh), Image.LANCZOS)) for i in range(3)])
    if ground is None: ink *= np.clip((hh-np.arange(hh))/(3*S), 0, 1)[:, None, None]
    page = np.zeros((H*S, W*S, 3), np.float32); x0, y0 = round(cx*S-ww/2), round(feet*S)-hh
    ax, ay = max(0, -x0), max(0, -y0); bx, by = min(ww, W*S-x0), min(hh, H*S-y0)
    page[y0+ay:y0+by, x0+ax:x0+bx] = ink[ay:by, ax:bx]
    return np.clip(page, 0, 1)

GROUNDS = [(.30, .16, .40), (.10, .22, .46), (.34, .20, .14), (.12, .26, .26)]    # sage, straw, blue, rose
def vignette(job):
    name, layers, friend, flip, tint = job
    rnd = np.random.default_rng(zlib.crc32(name.encode())); n = lambda size, o=3: noise(rnd, (H*S, W*S), size, o)
    x, y, scale = ANIMALS[friend][5]
    food, alpha, _ = paint_food(layers, rnd)
    fw, fh = round(IW*S*scale), round(IH*S*scale)
    fit = lambda c: np.asarray(Image.fromarray(c.astype(np.float32)).resize((fw, fh), Image.LANCZOS))
    rgb = np.ones((H*S, W*S, 3), np.float32); a = np.zeros((H*S, W*S), np.float32)
    x0, y0 = round(x*S), round(y*S); x1, y1 = min(W*S, x0+fw), min(H*S, y0+fh)
    a[y0:y1, x0:x1] = fit(alpha)[:y1-y0, :x1-x0]; a = np.clip(a, 0, 1)
    for i in range(3): rgb[y0:y1, x0:x1, i] = np.clip(fit(food[..., i]), 0, 1)[:y1-y0, :x1-x0]
    yy, xx = np.mgrid[0:H*S, 0:W*S]
    bottom = np.where(a.max(1) > .5)[0].max(); cols = np.where(a.max(0) > .5)[0]; cx, half = (cols.min()+cols.max())/2, (cols.max()-cols.min())/2
    top = np.where(a[:, round(62*S):round(106*S)].max(1) > .5)[0].min()/S
    # a loose wash behind, and the table under it
    blob = 1 - np.sqrt(((xx-W*S/2)/(W*S*.5))**2 + ((yy-H*S*.52)/(H*S*.49))**2) + (n(120)-.5)*.42
    frame = np.clip(np.minimum(np.minimum(xx, W*S-xx), np.minimum(yy, H*S-yy))/(9*S), 0, 1)
    wash = frame*np.clip(blob*5, 0, 1)*(.16+.3*n(90)) + np.exp(-((blob-.1)/.045)**2)*.05
    ground = np.exp(-(((yy-bottom+1*S)/(7*S))**2))*np.clip(1.25-np.abs(xx-W*S/2)/(W*S*.42)+(n(60)-.5)*.5, 0, 1)
    pigment = (wash + ground*.42*(.5+n(40, 4)))[..., None]*np.array(GROUNDS[tint])
    cast = np.exp(-(((yy-bottom+.5*S)/(3.2*S))**2 + ((xx-cx-3*S)/(half*1.08))**2)**1.5)
    pigment += (cast*.42*(.7+.5*n(24)))[..., None]*np.array([.50, .62, .55])
    # pen strokes on the ground
    strokes = np.clip(np.sin((yy+(n(70)-.5)*26)/2.9)*3-2.1, 0, 1)*ground*np.clip((n(28)-.5)*3, 0, 1)
    page = np.clip(1-pigment, 0, 1)*(1-strokes[..., None]*.45*(1-SEPIA))
    friend_ink = animal(friend, top+21 if ANIMALS[friend][4] is None else None)
    page = 1-(1-page)*(1-.75*np.clip(gaussian_filter(friend_ink.max(2), 9)*4, 0, 1))[..., None]    # clean paper under the animal
    page = np.clip(page*(1-friend_ink), 0, 1)
    page = page*(1-a[..., None]) + rgb*a[..., None]
    # opaque white where there is food, bare parchment elsewhere
    cover = np.maximum(1-(1-(1-page.min(2)))**3.2, a*.94)
    cover = np.clip(cover, 0, 1); cover = np.maximum(cover, 1-page.min(2)); body = np.where(cover[..., None] > .004, (page-(1-cover[..., None]))/np.maximum(cover[..., None], .004), 1)
    out = np.dstack([np.clip(body, 0, 1), cover]); 
    if flip: out = out[:, ::-1]
    img = Image.fromarray((np.clip(out, 0, 1)*255).round().astype(np.uint8), "RGBA").resize(FINAL, Image.LANCZOS)
    img.save(os.path.join(OUT, name + ".webp"), quality=70, method=5, alpha_quality=80)

if __name__ == "__main__":
    names = sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(HERE, "icons/*.svg")))
    chosen = sys.argv[1:] or names; os.makedirs(OUT, exist_ok=True)
    jobs = []
    for name, layers in zip(chosen, passes(chosen)):
        i = names.index(name); jobs.append((name, layers, "squirrels" if name in LOW else ORDER[i % len(ORDER)], (i//len(ORDER)) % 2 == 1, (i*3+i//4) % 4))
    with ProcessPoolExecutor(min(10, os.cpu_count() or 1)) as pool: list(pool.map(vignette, jobs))
