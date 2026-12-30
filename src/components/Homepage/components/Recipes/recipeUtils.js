import { API_URL } from "../../../../api";

export const RECIPES_URL = `${API_URL}/recipes`;

export const CATEGORIES = [
  { id: "desserts", label: "Desserts", icon: "🫐" },
  { id: "snacks", label: "Snacks", icon: "🌰" },
  { id: "main", label: "Main", icon: "🍲" },
  { id: "side", label: "Side", icon: "🍞" },
  { id: "drinks", label: "Drinks", icon: "🍵" },
];

// Not a shelf of its own: the recipes with a heart, from all of them
export const FAVORITES = "favorites";

export const isOnShelf = (recipe, shelf) =>
  !shelf || (shelf === FAVORITES ? Boolean(recipe.favorite) : recipe.category === shelf);

// Favourites first, and the rest as they were
export const favoritesFirst = (recipes) => [
  ...recipes.filter((recipe) => recipe.favorite),
  ...recipes.filter((recipe) => !recipe.favorite),
];

export const getCategory = (id) =>
  CATEGORIES.find((category) => category.id === id) || {
    id: "",
    label: "Recipe",
    icon: "🍄",
  };

export const imageUrl = (image) =>
  image && image.startsWith("/") ? `${API_URL}${image}` : image;

export const toText = (value) =>
  (Array.isArray(value) ? value.join("\n") : value || "").replace(/\r\n?/g, "\n");

const toLines = (value) =>
  toText(value)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const isHeading = (line) => /^[^.]{1,40}:$/.test(line);

// Recipes are stored as free text. These turn it into
// [{ heading, items: [...] }] so it can be laid out nicely.
const addTo = (sections, item) => {
  if (sections.length === 0) sections.push({ heading: "", items: [] });
  sections[sections.length - 1].items.push(item);
};

export const parseIngredients = (value) =>
  toLines(value).reduce((sections, line) => {
    const text = line.replace(/^[-•*]\s*/, "");
    if (isHeading(text)) sections.push({ heading: text.slice(0, -1), items: [] });
    else if (text) addTo(sections, text);
    return sections;
  }, []);

const STEP_NUMBER = /^\d{1,2}\s*[.)-](?!\d)\s*/;

export const parseSteps = (value) => {
  const lines = toLines(value);
  const isNumbered = lines.some((line) => STEP_NUMBER.test(line));

  return lines.reduce((sections, line) => {
    const current = sections[sections.length - 1];
    if (isHeading(line)) {
      sections.push({ heading: line.slice(0, -1), items: [] });
    } else if (isNumbered && !STEP_NUMBER.test(line) && current?.items.length) {
      // An unnumbered line in a numbered recipe continues the previous step
      current.items[current.items.length - 1] += `\n${line}`;
    } else {
      addTo(sections, line.replace(STEP_NUMBER, ""));
    }
    return sections;
  }, []);
};

export const countItems = (sections) =>
  sections.reduce((total, section) => total + section.items.length, 0);
