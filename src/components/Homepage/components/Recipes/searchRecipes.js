import { getCategory, toText } from "./recipeUtils";

const singular = (word) => (word.length > 3 ? word.replace(/s$/, "") : word);

// Some recipes are in Spanish and others in English: either word finds both
const SAME_THING = [
  "platano banana",
  "manzana apple",
  "limon limones lemon",
  "naranja orange",
  "fresa strawberry strawberries",
  "frambuesa raspberry raspberries",
  "arandano blueberry blueberries bilberry bilberries mustikka",
  "melocoton melocotones peach peaches",
  "calabaza pumpkin",
  "zanahoria carrot",
  "berenjena eggplant aubergine",
  "tomate tomato tomatoes",
  "cebolla onion",
  "ajo garlic",
  "seta champinon champinones mushroom chanterelle",
  "garbanzo chickpea",
  "patata potato potatoes",
  "avellana hazelnut",
  "almendra almond",
  "nuez nueces walnut",
  "cacahuete peanut",
  "castana chestnut",
  "bellota acorn",
  "avena oat",
  "harina flour",
  "azucar sugar",
  "miel honey",
  "canela cinnamon",
  "vainilla vanilla",
  "caramelo caramel",
  "huevo egg",
  "leche milk",
  "nata cream",
  "mantequilla butter",
  "queso cheese",
  "yogur yogurt yoghurt",
  "levadura yeast",
  "aceite oil",
  "cerdo pork",
  "ternera beef",
  "pollo chicken",
  "salchicha sausage",
  "pan bread",
  "galleta cookie",
  "bizcocho cake",
  "tarta tart pie cake",
  "magdalena muffin",
  "tortita pancake",
  "gofre waffle",
  "sopa soup caldo",
  "tostada toast",
  "chocolate choc",
  "postre dessert",
  "bebida drink",
  "vegano vegana vegan",
].map((group) => group.split(" ").map(singular));

const toWords = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// The start of a word is enough, so it finds things while still typing
const matcher = (typed) => {
  const term = singular(typed);
  const others = SAME_THING.filter((group) =>
    group.some((word) => word === term || (term.length > 3 && word.startsWith(term)))
  ).flat();
  return (word) => word.startsWith(term) || others.includes(singular(word));
};

// Recipes with all the words, first those that have them in the title
export const searchRecipes = (recipes, query) => {
  const matchers = toWords(query).map(matcher);
  if (matchers.length === 0) return recipes;
  const hasAll = (words) => matchers.every((matches) => words.some(matches));

  const inTitle = [];
  const inside = [];
  recipes.forEach((recipe) => {
    const title = toWords(recipe.title || "");
    if (hasAll(title)) inTitle.push(recipe);
    else if (
      hasAll([
        ...title,
        ...toWords(getCategory(recipe.category).label),
        ...toWords(toText(recipe.ingredients)),
      ])
    )
      inside.push(recipe);
  });
  return [...inTitle, ...inside];
};
