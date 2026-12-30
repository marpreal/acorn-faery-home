import {
  FAVORITES,
  favoritesFirst,
  isOnShelf, countItems, parseIngredients, parseSteps } from "./recipeUtils";

test("splits ingredients into sections and drops the dashes", () => {
  expect(
    parseIngredients(["- 50g butter\r\n-3.5dl milk\r\n\r\nFilling:\r\n\r\n- 1 1/2 cup cream"])
  ).toEqual([
    { heading: "", items: ["50g butter", "3.5dl milk"] },
    { heading: "Filling", items: ["1 1/2 cup cream"] },
  ]);
});

test("reads the numbering styles used in the recipes", () => {
  const steps = parseSteps([
    "1- Preheat\r\n2.Grease\r\nMake the crust:\r\n4 - Mix\r\nIt will be thin.\r\n5. Bake",
  ]);
  expect(steps).toEqual([
    { heading: "", items: ["Preheat", "Grease"] },
    { heading: "Make the crust", items: ["Mix\nIt will be thin.", "Bake"] },
  ]);
  expect(countItems(steps)).toBe(4);
});

test("treats each line as a step when nothing is numbered", () => {
  expect(parseSteps(["Mix", "1.5 cups of water go in", "Bake"])[0].items).toEqual([
    "Mix",
    "1.5 cups of water go in",
    "Bake",
  ]);
});

test("copes with empty recipes", () => {
  expect(parseIngredients(undefined)).toEqual([]);
  expect(parseSteps([""])).toEqual([]);
});

test("favourites come first, and have a shelf across the others", () => {
  const recipes = [
    { title: "A", category: "desserts" },
    { title: "B", category: "desserts", favorite: true },
    { title: "C", category: "main", favorite: true },
    { title: "D", category: "main", favorite: false },
  ];
  const titles = (list) => list.map(({ title }) => title).join("");
  expect(titles(favoritesFirst(recipes))).toBe("BCAD");
  expect(titles(recipes.filter((recipe) => isOnShelf(recipe, FAVORITES)))).toBe("BC");
  expect(titles(recipes.filter((recipe) => isOnShelf(recipe, "desserts")))).toBe("AB");
  expect(titles(recipes.filter((recipe) => isOnShelf(recipe, "")))).toBe("ABCD");
});
