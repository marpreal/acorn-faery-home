import { searchRecipes } from "./searchRecipes";

const recipes = [
  { title: "Gofres", category: "desserts", ingredients: ["2 plátanos maduros", "avena"] },
  { title: "Vegan Banana Cake", category: "desserts", ingredients: ["flour"] },
  { title: "Baba ganoush", category: "side", ingredients: ["1 berenjena", "limón"] },
  { title: "Champiñones rellenos", category: "snacks", ingredients: ["2 nueces"] },
  { title: "Crumble Bars", category: "snacks", ingredients: ["strawberries"] },
];
const find = (query) => searchRecipes(recipes, query).map(({ title }) => title);

test("finds by title or ingredient, in both languages, titles first", () => {
  expect(find("platano")).toEqual(["Vegan Banana Cake", "Gofres"]);
  expect(find("BANANAS")).toEqual(["Vegan Banana Cake", "Gofres"]);
  expect(find("limon")).toEqual(["Baba ganoush"]);
  expect(find("beren")).toEqual(["Baba ganoush"]);
});

test("understands irregular plurals", () => {
  expect(find("seta")).toEqual(["Champiñones rellenos"]);
  expect(find("walnut")).toEqual(["Champiñones rellenos"]);
  expect(find("fresas")).toEqual(["Crumble Bars"]);
});

test("needs all the words, and shows everything when empty", () => {
  expect(find("plátano avena")).toEqual(["Gofres"]);
  expect(find("  ")).toHaveLength(5);
  expect(find("pulpo")).toEqual([]);
});
