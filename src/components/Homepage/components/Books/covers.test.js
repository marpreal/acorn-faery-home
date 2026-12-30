import fs from "fs";
import path from "path";
import covers from "./covers.json";
import { localCover, pickCover } from "./covers";

test("every listed cover file exists", () => {
  const folder = path.join(process.cwd(), "public", "covers");
  Object.values(covers).forEach((file) =>
    expect(fs.existsSync(path.join(folder, file))).toBe(true)
  );
});

test("finds bundled covers, ignoring stray spaces", () => {
  expect(localCover("La sombra de la noche ")).toContain("covers/la-sombra-de-la-noche.jpg");
  expect(localCover("Unknown book")).toBeNull();
});

test("only accepts search results with the same title", () => {
  const docs = [
    { title: "Something else", cover_i: 1 },
    { title: "Dracula", cover_i: 2 },
  ];
  expect(pickCover("Drácula", docs)).toContain("/2-M.jpg");
  expect(pickCover("Wilt", docs)).toBeNull();
});
