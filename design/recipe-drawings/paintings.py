"""Paints the picture of every recipe with Z-Image Turbo (Apache 2.0) on this computer.

    sd-server --diffusion-model z_image_turbo-Q4_K.gguf --llm Qwen3-4B-Q4_K_M.gguf \\
        --vae ae.safetensors --offload-to-cpu --diffusion-fa          (stable-diffusion.cpp)
    python3 design/recipe-drawings/paintings.py FOLDER [name...]

The full size pictures are kept in FOLDER: delete one, or change its scene, to repaint it.
"""
import base64, json, os, subprocess, sys, urllib.request, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/recipe-drawings")

OIL = ("Classical oil painting, cozy cottage still life, thick visible brushstrokes, rich impasto, glossy highlights, deep warm shadows, golden candlelight, "
       "dark rustic wooden table and dark brown background. {food}, large and appetizing in the center. {extra}. Old master chiaroscuro, painterly, no text, no people.")
FAIRY = ("Golden age fairy tale book illustration, intricate watercolor and gouache painting, luminous jewel colors, lush enchanted forest full of vine leaves, moss and mushrooms, "
         "soft golden light. {food}, giant compared with the tiny creatures, large and appetizing in the center. {extra}. Finely detailed, whimsical, no text.")
O, F = OIL, FAIRY

SCENES = {
 "albondigas-en-salsa": (O, "A rustic earthenware bowl of glossy round meatballs in rich brown sauce with pine nuts and parsley", "A little mouse peeks over the edge of the table, bread crusts, garlic"),
 "almogrote-canario": (O, "A small clay bowl of thick orange-red cheese and paprika spread with a wedge of aged sheep cheese and toasted bread", "Dried red peppers, garlic cloves, a small mouse sniffing the cheese"),
 "arnadi-de-calabaza-y-boniato": (F, "A pointed cone-shaped mound of baked orange pumpkin and sweet potato pudding studded all over with whole almonds, in a clay dish", "Two tiny goblins in caps carry an almond, small pumpkins, autumn leaves"),
 "baba-ganoush": (O, "A ceramic bowl of creamy beige roasted eggplant dip with a swirl of olive oil, pomegranate seeds and parsley", "Whole shiny purple eggplants, lemon halves, flat bread on a linen cloth"),
 "banana-bread": (O, "A sliced loaf of moist golden brown banana bread on a floral china plate", "Two ripe yellow bananas, a steaming teacup, a ginger kitten peeking from behind the table"),
 "banana-bread-carrot-cake": (F, "A loaf cake with thick white cream cheese frosting, sliced to show orange carrot specks, on a mossy stump", "A brown rabbit in a little waistcoat holds a carrot, whole carrots with green leaves, wild flowers"),
 "barritas-de-proteina-y-cacahuete": (O, "A stack of chewy oat and peanut bars topped with dark chocolate", "Peanuts in their shells scattered around, a jar of honey, a red squirrel stealing a peanut"),
 "bilberry-buns": (F, "Round golden sweet buns filled with dark blue bilberry jam in their centers, on a plate", "A tiny winged fairy in a yellow dress sits on a bun, bilberry bushes with blue berries"),
 "biscoff-apple-crumble-bars": (O, "Square apple crumble bars with golden apple layer and caramel dripping, on a scalloped floral plate", "Red apples, cinnamon sticks, caramelized biscuits, maple leaves"),
 "bizcocho-de-avellana-con-frutos-rojos": (F, "A square slice of hazelnut sponge cake topped with raspberries, redcurrants and blueberries", "A tiny gnome with a red hat rolls a hazelnut, brambles with berries"),
 "bizcocho-de-avellanas": (O, "A rustic round hazelnut sponge cake with a slice cut out, dusted with sugar", "Whole hazelnuts and shells, a red squirrel peeking over the table, autumn oak leaves"),
 "bizcocho-de-avellanas-y-frutos-rojos": (O, "A loaf cake full of red berries and hazelnuts, sliced, on a floral porcelain plate", "Raspberries, redcurrants, hazelnuts, a steaming teapot with painted roses"),
 "bizcocho-de-chocolate-negro": (O, "A dense dark chocolate cake dusted with icing sugar, one slice cut out showing a moist crumb", "Broken dark chocolate, a silver spoon, a black kitten peeking from behind the table"),
 "bizcocho-saludable": (O, "A rustic brown oat and date loaf cake with grated coconut on top, sliced", "Dates, half a coconut, oat ears, a cup of tea"),
 "blueberry-muffins": (F, "Three big golden blueberry muffins with juicy blueberries bursting from the tops", "Tiny winged fairies carry blueberries, blueberry bush, mushrooms"),
 "bundt-cake-de-castana": (O, "A ring-shaped fluted chestnut bundt cake with white glaze dripping down its sides, on a cake stand", "Shiny brown chestnuts and spiky husks, autumn leaves, a little hedgehog beside it"),
 "caldo-de-huesos-con-ajo": (O, "A steaming earthenware bowl of clear golden broth with carrot, leek and herbs", "A whole head of garlic, carrots, thyme, a copper pot, rising steam"),
 "cannolis": (O, "Crisp golden fried cannoli tubes filled with white ricotta cream and pistachios on a floral plate", "Icing sugar, orange peel, a small jug, a lace cloth"),
 "caramel-apple-cake": (F, "A tall apple cake covered with glossy caramel dripping down, slices of apple on top", "A small goblin with big ears licks a drop of caramel, giant red apples, apple tree leaves"),
 "carrilleras-de-cerdo": (O, "A cast iron pot of tender braised pork cheeks in dark glossy red wine sauce with carrots", "Rosemary, a glass of red wine, rustic bread, steam"),
 "champinones-rellenos-de-almogrote": (O, "A clay plate of baked upside-down brown button mushroom caps, each filled like a cup with orange cheese spread and toasted breadcrumbs", "Fresh button mushrooms, thyme, garlic, a small mouse in the corner"),
 "chanterelle-infused-vodka": (F, "A corked clear glass bottle full of golden liquid with yellow chanterelle mushrooms inside", "A tiny mushroom sprite with a lantern beside it, chanterelles growing in moss, glowing light"),
 "chocolate-baked-yogurt": (O, "A white ramekin of baked chocolate custard with a raspberry on top and a silver spoon", "Raspberries, cocoa powder, a linen napkin, a little mouse"),
 "chocolate-chip-banana-bread": (O, "A banana loaf cake full of melting dark chocolate chips, thick slices", "A bunch of bananas, chocolate pieces, a glass of milk, warm candle"),
 "chocolate-orange-balls": (O, "A pile of round cocoa-dusted chocolate truffles on a small gold-rimmed plate", "Juicy cut oranges, orange peel spiral, dates, star anise"),
 "cinnamon-apple-babka": (O, "A braided cinnamon and apple babka loaf with glossy twisted swirls", "Cinnamon sticks, red apples, maple leaves, a cream cat peeking over the table"),
 "cinnamon-rolls": (O, "Sticky glazed cinnamon rolls with visible spirals and white icing dripping, on a linen napkin", "Cinnamon sticks, star anise, a painted teapot with steam, a white kitten peeking over the table"),
 "coca-valenciana": (O, "A long rectangular thin baked flatbread on a baking tray covered with strips of roasted red and green peppers, tomato and black olives, cut into square pieces", "Red peppers, olive oil jug, olive branch"),
 "cookies-americanas": (O, "A pile of big chocolate chip cookies with melted chocolate chunks, one bitten", "A glass of milk, a small mouse nibbling a crumb, a checked cloth"),
 "coquitos-con-almibar": (F, "Small rustic pyramid-shaped shredded coconut cakes with toasted brown tips, shaggy coconut texture, shining with syrup, on a green leaf", "A tiny fairy with dragonfly wings pours syrup from a jug, half a coconut, white flowers"),
 "donettes-saludables": (O, "Small chocolate glazed ring doughnuts stacked on a floral plate", "Cocoa, a banana, a cup of coffee with steam, a tabby kitten peeking"),
 "dorayakis": (F, "Two round golden brown Japanese dorayaki pancakes sandwiched with dark red bean paste", "A small fox in a little scarf sits beside them, red maple leaves, paper lantern"),
 "empanada-de-maiz-con-berberechos": (O, "A round golden rustic corn flour pie with a slice cut out showing cockles and onion filling", "Cockle seashells, dried corn cobs, parsley, a blue jug"),
 "empanada-de-trigo-con-pisto": (O, "A large round flat Galician empanada, golden double crust pie with a decorative dough lattice and braided border, one wedge cut out showing red pepper and tomato filling", "Tomatoes, red pepper, zucchini, a wooden spoon"),
 "galletas-de-avena": (F, "Three rustic oat cookies full of oat flakes leaning on each other", "Two harvest mice climb golden oat stems, poppies and wild grasses"),
 "galletas-de-calabaza": (F, "A tall pile of thick soft orange cookies with dark chocolate chips on a wooden plate", "A tiny witch sprite in a leaf hat sits on top of the pile, two very small pumpkins, autumn leaves"),
 "galletas-de-mantequilla-tostada-y-chocolate": (O, "Big rippled brown butter cookies with pools of melted dark chocolate and sea salt flakes", "A block of butter on a dish, chocolate shards, candlelight"),
 "gofres": (O, "Golden waffles with melting butter and honey running down the squares, on a plate", "A honey pot with a wooden dipper, blackberries, a little brown mouse"),
 "gofres-clasicos": (F, "Heart-shaped golden waffles topped with whipped cream and strawberries", "Tiny fairies with butterfly wings sprinkle sugar, wild strawberries with white flowers"),
 "gourmet-grilled-cheese-and-quick-tomato-soup": (O, "A golden grilled cheese sandwich with stretching melted cheese beside a bowl of red tomato soup with cream swirl", "Ripe tomatoes, basil leaves, steam"),
 "hazelnut-cheesecake": (O, "A slice of creamy baked hazelnut cheesecake with a biscuit base and chopped hazelnuts on top, on a floral plate", "Hazelnuts, a silver fork, a squirrel peeking over the table, autumn leaves"),
 "home-made-protein-bars": (O, "Rectangular oat and almond bars coated in dark chocolate, one cut open", "Almonds, oat flakes, a jug of milk, a linen cloth"),
 "homemade-beef-jerky": (O, "Strips of dark red dried beef jerky on a wooden board with a knife", "Peppercorns, smoked paprika, rosemary, an iron lantern"),
 "lemon-raspberry-loaf": (F, "A yellow lemon loaf cake with white glaze and pink raspberries, a slice cut", "A tiny fairy hugs a raspberry, big lemons with leaves, a bumblebee"),
 "madeleines-clasicas-francesas": (O, "Golden shell-shaped French madeleines on a porcelain plate", "A cup of linden tea, lemon, a lace napkin, a small vase of violets"),
 "madeleines-de-vainilla": (F, "A plate of golden spongy baked sponge cakes, madeleines molded in the shape of oak leaves and acorns, dusted with icing sugar, soft crumb visible in a bitten one", "A squirrel in a tiny cloak holds a madeleine, vanilla flowers"),
 "magdalenas-de-cacao-y-yogur": (O, "Dark cocoa cupcakes in paper cases with cracked domed tops and walnuts", "Cocoa powder, a jug of milk, cinnamon, a grey kitten peeking"),
 "maple-spice-acorn-cakes": (F, "A plate of small baked brown sponge cakes shaped like acorns, their caps dipped in chocolate and rolled in chopped nuts, one bitten to show the cake crumb", "Tiny gnomes carry one, red maple leaves, a jug of maple syrup"),
 "masa-de-pizza": (O, "A round rustic pizza with bubbling mozzarella, tomato sauce and basil leaves, blistered crust", "Flour, tomatoes, garlic, glowing wood oven light"),
 "moscovitas": (O, "Very thin flat round crisp caramelized almond florentine wafers full of chopped almonds, each with its underside coated in smooth milk chocolate, leaning in a stack on a plate", "Whole almonds, chocolate pieces, a small coffee cup, a tabby kitten peeking"),
 "mousse-cake-de-cereales-de-leche": (F, "A slice of white creamy mousse cake with biscuit base and chocolate and milk cereal pieces on top", "A little white cat fairy drinks milk from a tiny cup, daisies, glowing moon"),
 "mustikkapiirakka": (F, "A round Finnish blueberry pie with golden crust and creamy filling full of dark blueberries", "A small troll with a long tail peeks behind it, blueberry bushes, northern pine forest"),
 "natillas-con-galleta-maria": (O, "A clay bowl of creamy yellow custard sprinkled with cinnamon with a round Maria biscuit on top", "Cinnamon sticks, egg shells, lemon peel, a silver spoon"),
 "no-knead-sourdough-bread": (O, "A big round crusty sourdough loaf with deep scoring and floury crust, cut open", "Wheat ears, a bowl of flour, butter, a brown mouse nibbling a crumb"),
 "pan-baozi": (F, "Fluffy white steamed baozi buns with pleated tops in a round bamboo steamer", "A small red panda sleeps against the steamer, curling steam, bamboo leaves, paper lanterns"),
 "pan-casero": (O, "Rustic homemade crusty bread loaves in a wicker basket", "Wheat ears, a knife, a jug of milk, a sparrow pecking crumbs"),
 "pan-de-garbanzos": (O, "A golden loaf of chickpea bread with sesame and pumpkin seeds on top, sliced", "A bowl of chickpeas, lemon, olive oil, rosemary"),
 "pan-naan-vegano": (O, "Soft blistered golden naan flatbreads stacked on a wooden board with coriander", "Small brass bowls of colorful spices, garlic, a clay jug"),
 "pastel-de-zanahoria-con-pistachos": (F, "A round layered carrot cake with cream frosting and chopped green pistachios", "Two rabbits in little coats peek from behind, carrots with leaves, clover flowers"),
 "pb-j-baked-oats": (O, "A baking dish of golden baked oats with swirls of peanut butter and red berry jam", "A jar of strawberry jam, peanuts, bananas, a wooden spoon"),
 "peach-cobbler-cookies": (F, "A plate of thick golden crumble cookies, each with a hollow center filled with glossy diced peaches in syrup", "A tiny fairy sleeps on one cookie, a sliced peach with leaves, butterflies"),
 "postre-tipo-penasanta": (O, "A snowy mountain-shaped dessert of ice cream covered with toasted meringue peaks, on a glass cake stand", "Toasted almonds, small blue flame of liqueur, a crystal glass"),
 "pumpkin-spice-banana-bread": (O, "An orange pumpkin spice loaf cake, sliced, on a wooden board", "Small pumpkins, cinnamon, nutmeg, maple leaves, a black cat peeking"),
 "sausage-egg-muffins": (O, "Golden savory egg muffins with sausage and melted cheddar on a tin tray", "Brown eggs in a nest basket, parsley, a small hen figurine"),
 "soft-baked-lemon-poppyseed-cookies": (F, "Soft pale yellow lemon cookies speckled with black poppy seeds and white glaze", "Tiny fairies in poppy petal dresses, red poppies, lemons on the branch"),
 "strawberry-crumble-bars": (F, "Square crumble bars with a thick shining red strawberry layer", "A little hedgehog carries a strawberry on its back, wild strawberry plants"),
 "syrniki-de-requeson": (O, "Small round golden pan-fried cottage cheese pancakes with sour cream and berries", "A painted Russian teapot, raspberries, a jar of jam, a ginger cat peeking"),
 "takoyaki-sin-molde": (F, "Round golden takoyaki balls with dark glossy sauce, mayonnaise and green flakes in a wooden boat dish", "A tiny octopus spirit in a headband waves beside it, paper lanterns, night blue light"),
 "tarta-de-frutos-rojos-con-crumble": (F, "A round tart with crumble topping and bubbling dark red berry filling", "Small goblins with pointed ears carry cherries, blackberries, raspberries and grapes"),
 "tarta-de-manzana-y-yogur": (O, "A round golden baked apple and yogurt cake with thin apple slices fanned on top", "Green apples, a jug of cream, white apple blossom, linen"),
 "tarta-de-santiago": (O, "A round flat Spanish almond cake dusted with white icing sugar with a cross silhouette in the center", "Almonds, a scallop shell, lemon, almond blossom branch"),
 "tarta-tres-leches": (O, "A square slice of white sponge cake soaked in milk with whipped cream and cinnamon on top, in a small pool of milk on a plate", "Three small glass jugs of milk, a cherry, a white kitten peeking"),
 "the-too-much-cookies": (O, "Thick oat cookies filled with oozing sticky date caramel, one broken open", "Dates, oat flakes, dripping caramel spoon, autumn leaves"),
 "tiramisu-con-nata": (O, "A square slice of tiramisu with creamy layers, coffee soaked sponge and cocoa dust on a floral plate", "Coffee beans, a cup of black coffee, silver spoon, steam"),
 "tortitas-de-avena-o-gofres": (O, "A stack of oat pancakes with a golden waffle leaning on it, maple syrup pouring", "Blueberries, oat ears, a small jug, a red squirrel peeking"),
 "tortitas-esponjosas": (F, "A tall wobbling stack of very fluffy thick souffle pancakes with butter and honey dripping", "A small bear cub hugs a honey pot, bees, clover flowers"),
 "tostadas-al-horno": (O, "Thick toasted bread slices with bubbling melted golden cheese", "A wedge of cheese, thyme, two mice peeking over the board"),
 "trufas-de-cookie-dough-de-platano": (O, "Round chocolate coated cookie dough truffles, one bitten to show chocolate chips inside", "A banana, chocolate shards, small paper cases"),
 "trufas-de-platano-y-avellana": (F, "A pile of round dark chocolate truffles rolled in chopped hazelnuts", "A dormouse sleeps curled against them, hazel branch with nuts, ferns"),
 "vegan-banana-cake": (F, "A round banana cake with caramelized banana slices on top", "A tiny fairy with leaf wings slides on a banana, green ferns, white flowers"),
 "vino-caliente-especiado": (O, "A glass mug of steaming dark red mulled wine with an orange slice, cinnamon stick and star anise", "Oranges with cloves, holly, candle flame, curling steam"),
 "white-chocolate-matcha-cookies": (F, "Green matcha cookies with melting white chocolate chunks", "A small green frog in a leaf hat drinks tea, tea leaves, white flowers, fireflies"),
 "wrap-con-base-de-zanahoria": (F, "A soft rolled tortilla wrap of pale orange color cut in two halves on a plate, showing spiral layers of melted cheese, green lettuce and red tomato", "A rabbit in a green waistcoat stands beside the plate holding a small carrot, vegetable garden"),
}

def prompt(name):
    style, food, extra = SCENES[name]
    return style.format(food=food, extra=extra)

def paint(url, text, png, width=768, height=576, seed=0):
    """Asks the server for one picture"""
    body = json.dumps({"prompt": text, "width": width, "height": height, "steps": 8, "cfg_scale": 1, "seed": seed}).encode()
    answer = urllib.request.urlopen(urllib.request.Request(url + "/sdapi/v1/txt2img", body, {"Content-Type": "application/json"}), timeout=280)
    open(png, "wb").write(base64.b64decode(json.load(answer)["images"][0]))

if __name__ == "__main__":
    raw = os.path.abspath(sys.argv[1]); os.makedirs(raw, exist_ok=True); url = os.environ.get("PAINTER", "http://127.0.0.1:8368")
    for name in sys.argv[2:] or SCENES:
        png = os.path.join(raw, name + ".png")
        if not os.path.exists(png): paint(url, prompt(name), png, seed=zlib.crc32(name.encode()) % 100000)
        subprocess.run(["magick", png, "-resize", "600x450", "-quality", "80", os.path.join(OUT, name + ".webp")], check=True)
        print(name, flush=True)
