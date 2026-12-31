import fs from "fs";
import path from "path";
import drawings from "./drawings.json";
import translated from "./translatedDrawings.json";
import { findDrawing } from "./RecipeDrawing";

test("each recipe gets its own drawing, and the new ones a similar one", () => {
  expect(findDrawing("Bundt cake de castaña")).toBe("bundt-cake-de-castana");
  expect(findDrawing("PB&J Baked Oats")).toBe("pb-j-baked-oats");
  expect(findDrawing("Galletas de jengibre")).toBe("galletas-de-mantequilla-tostada-y-chocolate");
  expect(findDrawing("Gazpacho")).toBeNull();
});

test("the translated recipes keep their own drawing", () => {
  expect(findDrawing("Rollitos de canela")).not.toBe("cinnamon-apple-babka");
  expect(findDrawing("Babka de manzana y canela")).toBe("cinnamon-apple-babka");
  Object.values(translated).forEach((name) => expect(drawings).toContain(name));
});

test("all the drawings exist", () => {
  const folder = path.join(process.cwd(), "public/recipe-drawings");
  expect(fs.readdirSync(folder).sort()).toEqual(drawings.map((name) => `${name}.webp`).sort());
});
