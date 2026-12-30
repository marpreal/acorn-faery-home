import { monthDays, partLabel } from "./diaryUtils";

const at = (...parts) => ({ createdAt: new Date(...parts).toISOString() });

test("months start on Monday", () => {
  const days = monthDays(2026, 11); // 1 December 2026 is a Tuesday
  expect(days.slice(0, 2)).toEqual([null, "2026-12-01"]);
  expect(days).toHaveLength(32);
  expect(monthDays(2028, 1).filter(Boolean)).toHaveLength(29);
});

test("labels show when there was a pause", () => {
  const morning = at(2026, 11, 30, 9, 5);
  const evening = at(2026, 11, 30, 21, 40);
  const later = at(2027, 0, 2, 8, 0);
  expect(partLabel("2026-12-30", morning)).toBe("At 09:05");
  expect(partLabel("2026-12-30", evening, morning)).toBe("A pause... back at 21:40");
  expect(partLabel("2026-12-30", later, evening)).toBe(
    "A long pause... back on 2 January, at 08:00"
  );
  expect(partLabel("2026-12-29", morning)).toBe("Written on 30 December, at 09:05");
});
