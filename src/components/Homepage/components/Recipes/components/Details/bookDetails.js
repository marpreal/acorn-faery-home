import { toText } from "../../recipeUtils";

// Always the same numbers for the same text, so that a page keeps its stains
const createDice = (text) => {
  let seed = 2166136261;
  for (const letter of text) seed = Math.imul(seed ^ letter.codePointAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const UNITS =
  "kg|g|gr|mg|ml|cl|dl|l|oz|lb|cp|cs|cdas?|cdtas?|cucharadas?|cucharaditas?|cacitos?|tazas?|vasos?|medidas?|pizcas?|puñados?|cups?|tbsps?|tsps?|tablespoons?|teaspoons?";
const NUMBER = "(?:\\d+(?:[.,]\\d+)?(?:\\s?[½⅓⅔¼¾]|\\s\\d\\/\\d|\\/\\d+)?|[½⅓⅔¼¾])";
const AMOUNT = new RegExp(`^${NUMBER}(?:\\s?(?:[-–/]|a|o)\\s?${NUMBER})*(?:\\s?(?:${UNITS})(?![\\p{L}]))?`, "iu");

// "250 g de harina" -> ["250 g", " de harina"]
export const splitAmount = (text) => {
  const amount = text.match(AMOUNT)?.[0] || "";
  return [amount, text.slice(amount.length)];
};

// What each ingredient leaves on the paper. The first ones are the prettiest.
const SPILLS = [
  [/chocolate|cacao|cocoa|brownie/, "#6a2c0c", ["smear", "splash", "powder"]],
  [/frutos rojos|frutos del bosque|fresa|frambuesa|cereza|strawberr|raspberr|berries/, "#a11d3f", ["splash", "blot"]],
  [/arandano|moras?\b|blueberr|bilberr/, "#54296f", ["blot", "splash"]],
  [/vino tinto|red wine/, "#7d1c3c", ["ring", "splash"]],
  [/cafe\b|coffee|espresso/, "#6b3d1c", ["ring"]],
  [/tomate|tomato/, "#bd3a1a", ["splash", "blot"]],
  [/matcha|pesto|albahaca|perejil|cilantro|espinaca/, "#61802a", ["splash", "powder"]],
  [/soja|soy sauce/, "#4a2a16", ["splash", "ring"]],
  [/calabaza|zanahoria|naranja|melocoton|pumpkin|carrot|pimenton/, "#cf6a1a", ["splash", "blot"]],
  [/miel\b|caramelo|dulce de leche|sirope|honey|maple/, "#b8741a", ["smear", "ring", "blot"]],
  [/canela|especias|cinnamon|clavo|jengibre/, "#8a4a1a", ["powder"]],
  [/\bte\b|infusion|\btea\b/, "#8a5524", ["ring"]],
];
const GREASE = [/mantequilla|aceite|butter|\boil\b|nata|queso/, "#a8741c", ["grease"]];

// Dark smears would hide the words above them
const STRENGTH = { smear: 0.62, splash: 0.85, blot: 0.7, ring: 0.75, powder: 0.75, grease: 0.6 };
const SIZE = { smear: [8, 11], splash: [9, 14], blot: [8, 12], ring: [10, 12], powder: [11, 16], grease: [8, 13] };
// Corners and edges, in % of the page, where there is less to read
const SPOTS = [
  [88, 91],
  [11, 93],
  [94, 62],
  [50, 96],
  [7, 6],
];

const plain = (text) =>
  toText(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Some pages are stained with something of the recipe, and some are clean
export const stainsFor = (recipe, page) => {
  const dice = createDice(`${recipe.title} ${page}`);
  const pick = (list) => list[Math.floor(dice() * list.length)];
  const words = `${plain(recipe.title)}\n${plain(recipe.ingredients)}`;
  const spills = SPILLS.filter(([pattern]) => pattern.test(words));
  const chosen = [];
  if (spills.length && dice() < (page === 0 ? 0.75 : 0.55)) chosen.push(pick(spills));
  if (GREASE[0].test(words) && dice() < 0.3) chosen.push(GREASE);

  const spots = [...SPOTS];
  return chosen.map(([, color, shapes]) => {
    const shape = pick(shapes);
    const [x, y] = spots.splice(Math.floor(dice() * spots.length), 1)[0];
    const [small, big] = SIZE[shape];
    return {
      shape,
      color,
      strength: STRENGTH[shape],
      size: Math.round(small + dice() * (big - small)),
      x: Math.round(x + dice() * 6 - 3),
      y: Math.round(y + dice() * 6 - 3),
      turn: Math.round(dice() * 360),
    };
  });
};

const TAPES = ["leaves", "toadstools", "flowers", "gingham"];
const WAYS = [["top"], ["left", "right"], ["left", "low"]];

export const tapesFor = (title) => {
  const dice = createDice(title);
  const name = TAPES[Math.floor(dice() * TAPES.length)];
  const corners = WAYS[Math.floor(dice() * WAYS.length)];
  const tilt = (1.2 + dice() * 1.8) * (dice() < 0.5 ? -1 : 1);
  return { tilt: Number(tilt.toFixed(1)), tapes: corners.map((corner) => ({ name, corner })) };
};
