"""The animals of the burrows and the waiting fairy in every pose they act in.
    python3 design/burrows/poses.py FOLDER [name or name:seed...]
Needs the painter of design/recipe-drawings/paintings.py. cut-poses.sh cuts them out.
"""
import os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
import importlib.util
def load(path):
    spec = importlib.util.spec_from_file_location("load", os.path.join(HERE, path))
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module
animals = load("paintings.py"); paint = animals.paint
STYLE, ALONE, COOK, OWL, FROG, APE, CARRIER = (getattr(animals, n) for n in ("STYLE", "ALONE", "COOK", "OWL", "FROG", "APE", "CARRIER"))

# Our own fairy. Botanical care, an old northern forest and a bit of goblin mischief.
FAIRY_STYLE = "Antique fairy tale book illustration from the 1910s, fine brown ink line and delicate transparent watercolour, botanical precision, muted moss green, ochre and dusty rose, soft golden light. "
FAIRY = "a strange wild woodland faery creature, not human, with luminous fresh spring green skin, clearly green like a young leaf, a few darker green freckles and a soft pink blush, a narrow heart shaped face with high cheekbones and a pointed chin, huge slanted eyes that are entirely glossy black with no white at all, very long thin pointed ears like leaves, sly crooked smile, long tangled dark green hair of moss and ivy with tiny white flowers, two thin curled fern antennae, a crown of twigs and small red berries, slender long arms and legs, knee length ragged dress of overlapping bright green young leaves and fern fronds with a few pale pink flowers, bare feet, two pairs of veined translucent glowing pale mint green luna moth wings"
FULL = " Full figure, head to toes."

def fairy(pose): return FAIRY_STYLE + FAIRY[0].upper() + FAIRY[1:] + ". " + pose + FULL + ALONE, 640, 768
def mole(pose): return STYLE + COOK.capitalize() + ", seen from the front, upper body only. " + pose + ALONE, 640, 640
MOUSE = "a small plump light brown mouse with big round pink ears, wearing only a tiny moss green cap and a mustard yellow apron"
SQUIRREL = "a red squirrel with tufted ears and a big bushy tail"

PICTURES = {
 "fairy-stand": fairy("She stands facing the viewer with her hands behind her back, head tilted, curious."),
 "fairy-walk-1": fairy("Side view facing right, walking with a long open step, front leg stretched forward with the heel on the ground, back leg stretched behind on its toes, a small wicker basket of flowers hanging from her hand stretched in front of her."),
 "fairy-walk-2": fairy("Side view facing right, standing upright on one straight leg, the other knee lifted in front with the foot hanging beside the standing leg, like in the middle of a march step, legs close together, a small wicker basket of flowers on her arm."),
 "fairy-smell": fairy("Side view, she bends forward to the right with closed eyes and a blissful smile, sniffing, hands on her knees. No flowers in front of her."),
 "fairy-throw-1": fairy("She holds a big heap of flower petals in both cupped hands close to her chest, looking at it with mischief."),
 "fairy-throw-2": fairy("She throws both arms up high and wide in the air with open hands, joyful open mouth, on tiptoe."),
 "fairy-laugh-1": fairy("She giggles, covering her mouth with both hands, eyes squeezed shut, shoulders raised."),
 "fairy-laugh-2": fairy("She laughs out loud bending forward, holding her belly with both hands, eyes squeezed shut, mouth wide open."),
 "fairy-sit": fairy("She sits on top of a big red toadstool with white dots, legs dangling, chin resting on one hand, looking to the side."),
 "fairy-fly": fairy("Side view, she flies to the right through the air, body stretched almost horizontal, arms forward, legs behind, hair streaming back, wings raised high."),

 "foxglove": (FAIRY_STYLE + "One tall pink foxglove plant with many bells and big green leaves at its foot." + ALONE, 384, 768),
 "toadstool": (FAIRY_STYLE + "One red toadstool with white dots, a very wide flat cap like a stool seat and a short thick pale stem, some moss at its foot, side view." + ALONE, 512, 512),
 "forest": (FAIRY_STYLE + "A deep ancient northern fairy tale forest at dusk, huge dark mossy trunks and twisted roots at both sides, mossy boulders, ferns, a misty golden glow in the middle between the trunks, a flat clear mossy path along the whole bottom seen from the side. Empty forest, no people, no animals, no text.", 896, 512),

 "mole-taste": mole("He bites a round slice of orange carrot held up to his mouth with one paw, eyes closed with pleasure, the other paw rests on the belly."),
 "mole-wipe": mole("He has taken off his round spectacles and wipes them with a corner of the green apron, squinting."),
 "mole-scold": mole("Angry and grumpy, he shakes a raised wooden spoon in one paw, the other paw on his hip, mouth open shouting."),
 "mouse-walk": (STYLE + MOUSE.capitalize() + ", side view walking happily to the right on two legs, empty hands, swinging the arms." + FULL + ALONE, 512, 704),
 "mouse-wave": (STYLE + MOUSE.capitalize() + ", front view, standing, waving hello with one raised hand, proud smile." + FULL + ALONE, 512, 704),
 "pie": (STYLE + "One round golden baked pie with a lattice crust in a dish, seen from the front and slightly above." + ALONE, 512, 384),
 "squirrel-run": (STYLE + SQUIRREL.capitalize() + ", side view running fast to the right on all fours, carrying a whole orange carrot with green leaves in its mouth, sneaky eyes." + ALONE, 768, 512),
 "squirrel-sneak": (STYLE + SQUIRREL.capitalize() + ", side view sneaking on tiptoe to the left on two legs, both front paws reaching out to grab something, mischievous." + ALONE, 640, 640),

 "ape-read": (STYLE + APE.capitalize() + ", sitting on the floor with crossed legs, front view, leafing through a big open book on his lap, interested." + FULL + ALONE, 640, 704),
 "ape-think": (STYLE + APE.capitalize() + ", standing, front view, scratching the top of his head with one long arm, puzzled, looking at one red book in the other hand." + FULL + ALONE, 576, 768),
 "ape-shelve": (STYLE + APE.capitalize() + ", seen from behind, standing and reaching up high to the left with one very long arm to put a red book on a shelf that is not in the picture." + FULL + ALONE, 576, 832),
 "frog-yawn": (STYLE + FROG.capitalize() + ", seen from the front, upper body only, giving a huge yawn with closed eyes, one hand in front of the mouth, an open book in the other hand." + ALONE, 576, 576),
 "frog-write": (STYLE + FROG.capitalize() + ", seen from the front, upper body only, writing with a long white feather quill in an open notebook in front of it, tongue sticking out, concentrated, looking down." + ALONE, 576, 576),
 "frog-idea": (STYLE + FROG.capitalize() + ", seen from the front, upper body only, happy with a sudden idea, one finger raised up, big round eyes, an open book in the other hand." + ALONE, 576, 576),
 "owl-side": (STYLE + OWL.replace("front view", "the head turned to its side looking to the left, body from the front").capitalize() + ", surprised big eyes." + ALONE, 512, 576),
 "porter-fall": (STYLE + CARRIER.capitalize() + ", has just tripped and sits on the floor, dizzy, with many colorful old books scattered around and one open book on top of its head." + FULL + ALONE, 704, 576),
 "porter-walk": (STYLE + CARRIER.capitalize() + ", side view walking to the right on two legs, empty paws, embarrassed." + FULL + ALONE, 512, 640),
}

if __name__ == "__main__":
    folder = os.path.abspath(sys.argv[1]); os.makedirs(folder, exist_ok=True)
    for wish in sys.argv[2:] or PICTURES:
        name, _, seed = wish.partition(":"); start = time.time(); text, w, h = PICTURES[name]
        paint(os.environ.get("PAINTER", "http://127.0.0.1:8368"), text, os.path.join(folder, f"{name}{'-' + seed if seed else ''}.png"), w, h, int(seed or 7))
        print(wish, round(time.time() - start), flush=True)
