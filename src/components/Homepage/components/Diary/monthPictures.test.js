import { monthPicture } from "./monthPictures";

test("every month has its own painting", () => {
  const months = Array.from({ length: 12 }, (_, month) => monthPicture(month));
  expect(new Set(months.map(({ title }) => title)).size).toBe(12);
  expect(months.every(({ src }) => src)).toBe(true);
});
