import fs from "fs";
import path from "path";
import drawings from "./drawings.json";
import { findDrawing } from "./RecipeDrawing";

test("each recipe gets its own drawing, and the new ones a similar one", () => {
  expect(findDrawing("Bundt cake de castaña")).toBe("bundt-cake-de-castana");
  expect(findDrawing("PB&J Baked Oats")).toBe("pb-j-baked-oats");
  expect(findDrawing("Galletas de jengibre")).toBe("galletas-de-mantequilla-tostada-y-chocolate");
  expect(findDrawing("Gazpacho")).toBeNull();
});

test("all the drawings exist", () => {
  const folder = path.join(process.cwd(), "public/recipe-drawings");
  expect(fs.readdirSync(folder).sort()).toEqual(drawings.map((name) => `${name}.svg`).sort());
});
