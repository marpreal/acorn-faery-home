"""Paints the music buttons at the top of the page, like the honey jar.
    python3 design/player-buttons/paint.py
"""
import importlib.util, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("jar", os.path.join(HERE, "../honey-jar/paint.py"))
jar = importlib.util.module_from_spec(spec); spec.loader.exec_module(jar)
INK, stroke, shape, at, rnd = jar.INK, jar.stroke, jar.shape, jar.at, jar.rnd

def green(x, y, a, s=1, fill="#2f7a3c"):
    return at(x, y, a, s, shape("M0 0C-9 -5 -9 -17 0 -24C9 -17 9 -5 0 0Z", fill, 2.6, "#0f2c18"), stroke("M0 -2V-18M0 -8L-4 -12M0 -8L4 -12", "#b9dc8a", 1.5, .8))

def slice_of_wood():
    """A round slice of a branch, with its bark and rings"""
    s = '<circle cx="50" cy="50" r="42" fill="url(#wood)" stroke="%s" stroke-width="5"/>' % INK
    for i in range(30):
        t = math.radians(i*12+rnd.uniform(-3, 3)); s += stroke(f"M{50+37*math.cos(t):.1f} {50+37*math.sin(t):.1f}L{50+41*math.cos(t):.1f} {50+41*math.sin(t):.1f}", "#3c1b09", 2, .6)
    s += '<circle cx="50" cy="50" r="34.500" fill="#e9bd80" stroke="#5a2f12" stroke-width="2.500"/>'
    for r in (30, 24.5, 18, 11): s += f'<ellipse cx="{50+(34-r)*.08:.1f}" cy="50" rx="{r}" ry="{r*.95:.1f}" fill="none" stroke="#a8692f" stroke-width="1.700" opacity=".6"/>'
    return s + stroke("M22 40Q28 24 44 20", "#fff0cf", 3.5, .8)

def skip():
    """Previous song. The page mirrors it for the next one"""
    arrow = "M{0} 50L{1} 33Q{2} 31 {2} 35V65Q{2} 69 {1} 67Z"
    s = slice_of_wood() + shape(arrow.format(23, 44, 48), "#4a2410", 3) + shape(arrow.format(47, 68, 72), "#4a2410", 3)
    s += stroke("M31 47L43 37M55 47L67 37", "#c98a4e", 2.6, .9)
    return s + green(74, 88, 62, .95) + green(78, 84, 18, .8, "#4b9443")

def flower_clock(icon):
    leaves = ""
    for i in range(20):
        t = math.radians(i*18); leaves += green(50+33*math.sin(t), 50-33*math.cos(t), i*18+22, .66, rnd.choice(["#2f7a3c", "#1f5f35", "#4b9443"]))
    s = '<circle cx="50" cy="50" r="38" fill="#17442a" stroke="%s" stroke-width="4"/>' % INK + leaves
    s += '<circle cx="50" cy="50" r="31" fill="url(#brass)" stroke="%s" stroke-width="4"/>' % INK + stroke("M28 42Q33 27 47 24", "#fffbe0", 4, .9)
    return s + icon + jar.flower(17, 76, .72, 10) + jar.flower(84, 77, .55, -8)

ICON = "#3a1a08"
play = lambda: flower_clock(shape("M41 34Q41 31 44 32.500L67 47.500Q70 50 67 52.500L44 67.500Q41 69 41 66Z", ICON, 3) + stroke("M46 40L56 46.500", "#a8602a", 3, .9))
pause = lambda: flower_clock("".join(shape(f"M{x} 35Q{x} 32 {x+3} 32H{x+7}Q{x+10} 32 {x+10} 35V65Q{x+10} 68 {x+7} 68H{x+3}Q{x} 68 {x} 65Z", ICON, 2.5) + stroke(f"M{x+4} 38V50", "#a8602a", 2.6, .9) for x in (37, 53)))
note = lambda: flower_clock(stroke("M43 63V38L63 33V58", ICON, 5) + shape("M41 35L65 29V38L41 44Z", ICON, 2) + "".join(f'<ellipse cx="{x}" cy="{y}" rx="6.500" ry="5" fill="{ICON}" transform="rotate(-20 {x} {y})"/>' for x, y in ((38, 64), (58, 59))))

if __name__ == "__main__":
    for name, paint in dict(skip=skip, play=play, pause=pause, note=note).items():
        jar.render(name, paint, 0, 0, 100, 100, os.path.join(HERE, "../../src/assets/images/player-buttons"), 1.7)
