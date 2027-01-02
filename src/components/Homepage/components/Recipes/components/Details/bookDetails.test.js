import { splitAmount, stainsFor, tapesFor } from "./bookDetails";

test("finds the amount at the start of an ingredient and keeps every letter", () => {
  const amounts = {
    "250 g de harina": "250 g",
    "1 1/2 cdtas de sal kosher": "1 1/2 cdtas",
    "½ taza de harina de avena": "½ taza",
    "1½ cucharaditas de canela": "1½ cucharaditas",
    "100-150 g de harina por persona": "100-150 g",
    "3 huevos": "3",
    "2 limones": "2",
    "1 litro de leche": "1",
    "1 o 2 dientes de ajo": "1 o 2",
    "1 ajo": "1",
    "62,5 g de harina": "62,5 g",
    "Sal al gusto": "",
  };
  Object.entries(amounts).forEach(([text, amount]) => {
    expect(splitAmount(text)).toEqual([amount, text.slice(amount.length)]);
  });
});

test("the stains come from the recipe and never change", () => {
  const recipe = { title: "Brownie", ingredients: "150 g de chocolate negro\n3 huevos" };
  const pages = Array.from({ length: 40 }, (_, page) => stainsFor(recipe, page));
  expect(pages).toEqual(pages.map((_, page) => stainsFor(recipe, page)));
  const stains = pages.flat();
  expect(stains.length).toBeGreaterThan(5);
  expect(pages.some((page) => page.length === 0)).toBe(true);
  expect(new Set(stains.map(({ color }) => color)).size).toBe(1);
});

test("nothing coloured, nothing stained", () => {
  const bread = { title: "Pan", ingredients: "Harina\nAgua\nSal" };
  expect(Array.from({ length: 20 }, (_, page) => stainsFor(bread, page)).flat()).toEqual([]);
});

test("every picture has its tape", () => {
  ["Gofres", "Tiramisú", "Pan"].forEach((title) => {
    expect(tapesFor(title).tapes.length).toBeGreaterThan(0);
    expect(tapesFor(title)).toEqual(tapesFor(title));
  });
});
