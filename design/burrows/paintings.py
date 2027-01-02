"""Paints the animals of the kitchen and of the library with Z-Image Turbo, on a
plain background that cut.sh takes away. See design/recipe-drawings/paintings.py
for the program that paints.
    python3 design/burrows/paintings.py FOLDER [name or name:seed...]
"""
import os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../recipe-drawings"))
from paintings import paint

STYLE = "Vintage storybook illustration, soft gouache with fine brown ink outlines, warm muted colors, cute. "
ALONE = " Isolated on a plain pure white background, nothing else, no shadow, no text."
COOK = "a small chubby velvety dark grey mole with a long pink pointed snout, tiny eyes behind little round brass spectacles, big pink digging paws, wearing a white chef hat and a moss green apron"
CARRIER = "a small chubby velvety dark grey-brown mole with a long pink pointed snout, tiny eyes, big pink paws, wearing a rust red knitted scarf"
OWL = "a small round fluffy brown tawny owl with a cream face and big brass reading spectacles, wearing a little plum purple bow tie, perched, front view, full figure"
FROG = "a small green frog student with a mustard yellow knitted vest and a tiny brown beret"
APE = "a friendly orangutan librarian with long shaggy orange hair, kind brown face, small half-moon glasses and a dark green waistcoat"

PICTURES = {
 "mole": (STYLE + COOK.capitalize() + ", seen from the front, upper body only. One paw raised high holds a big kitchen knife, the other paw holds an orange carrot down in front of the belly. Happy." + ALONE, 640, 640),
 "board": (STYLE + "A wooden chopping board seen from the front and slightly above, with a big orange carrot partly cut in round slices and a few small brown mushrooms." + ALONE, 640, 384),
 "library": (STYLE + "Interior of a tiny cozy library inside a hollow tree, framed all around by an arch of thick twisted roots and branches with a few green leaves. Crooked wooden bookshelves full of colorful old books cover the back wall, a wooden ladder leans on the right shelf, a small round window with evening blue light high on the right, a hanging brass lantern glowing, a patterned rug on the floor at the right. In the foreground along the bottom left a wide wooden study desk seen from the front, with a lit candle and an ink pot. Empty room, no animals, no people. Plain white background around the roots, no text.", 768, 768),
 "librarian": (STYLE + APE.capitalize() + ", hanging by one very long arm stretched straight up above the head, the hand gripping, the other arm holds three old books against the chest, legs dangling, smiling with closed mouth, front view, full figure." + ALONE, 576, 832),
 "frog": (STYLE + FROG.capitalize() + ", seen from the front, upper body only, reading a big open book that it holds up in front with both hands, curious eyes looking down over the book." + ALONE, 576, 576),
 "owl": (STYLE + OWL.capitalize() + ", big round eyes wide open." + ALONE, 512, 576),
 "owl-asleep": (STYLE + OWL.capitalize() + ", eyes closed, asleep." + ALONE, 512, 576),
 "book": (STYLE + "One single closed thick old red leather book with golden lines, standing upright, seen exactly from the spine side." + ALONE, 384, 576),
 # The plate on the empty pages of the recipe book. No cutting out: it stays a whole page.
 "squirrels": ("Antique natural history book plate, delicate watercolour and brown ink, warm autumn colors, on plain cream paper. Two red squirrels with tufted ears having a cosy tea on top of a big mossy oak stump: the left one pours tea from a little copper teapot, the right one holds an acorn cup with both paws. On the stump, a tiny loaf of acorn bread and a small jar of honey. Ferns, red toadstools and blackberries grow around the foot of the stump, a garland of oak leaves and acorns hangs along the top. Empty cream paper between. No text, no signature.", 640, 896),
 "porter": (STYLE + CARRIER.capitalize() + ", side view walking to the right on two legs, carrying with both paws a very tall wobbly stack of colorful old books, higher than its head." + ALONE, 576, 704),
}

if __name__ == "__main__":
    folder = os.path.abspath(sys.argv[1]); os.makedirs(folder, exist_ok=True)
    for wish in sys.argv[2:] or PICTURES:
        name, _, seed = wish.partition(":"); start = time.time(); text, w, h = PICTURES[name]
        paint(os.environ.get("PAINTER", "http://127.0.0.1:8368"), text, os.path.join(folder, f"{name}{'-' + seed if seed else ''}.png"), w, h, int(seed or 7))
        print(wish, round(time.time() - start), flush=True)
