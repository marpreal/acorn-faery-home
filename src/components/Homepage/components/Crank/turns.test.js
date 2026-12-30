import { createTurns, NOTE, WEATHERS } from "./turns";

test("every round brings all the weathers and one note, never twice in a row", () => {
  const next = createTurns();
  let last;
  for (let round = 0; round < 200; round++) {
    const turns = Array.from({ length: WEATHERS.length + 1 }, next);
    expect([...turns].sort()).toEqual([...WEATHERS, NOTE].sort());
    turns.forEach((turn) => {
      expect(turn).not.toBe(last);
      last = turn;
    });
  }
});
