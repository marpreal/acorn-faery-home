import { handAngles } from "./handAngles";

const at = (hours, minutes) => handAngles(new Date(2026, 0, 1, hours, minutes));

test("the hands point to the time", () => {
  expect(at(0, 0)).toEqual({ hour: 0, minute: 0 });
  expect(at(3, 0)).toEqual({ hour: 90, minute: 0 });
  expect(at(18, 30)).toEqual({ hour: 195, minute: 180 });
  expect(at(23, 59)).toEqual({ hour: 359.5, minute: 354 });
});
