import { isBedtime, onEveryHour } from "./hours";

afterEach(() => jest.useRealTimers());

test("the hour strikes once, on the hour, every hour", () => {
  jest.useFakeTimers("modern");
  jest.setSystemTime(new Date(2026, 11, 30, 21, 59, 30));
  const strike = jest.fn();
  const stop = onEveryHour(strike);

  jest.advanceTimersByTime(29000);
  expect(strike).not.toHaveBeenCalled();
  jest.advanceTimersByTime(2000);
  expect(strike).toHaveBeenCalledTimes(1);
  expect(strike).toHaveBeenLastCalledWith({ hour: 22, isOnTime: true });
  jest.advanceTimersByTime(60 * 60 * 1000);
  expect(strike).toHaveBeenCalledTimes(2);
  expect(strike).toHaveBeenLastCalledWith({ hour: 23, isOnTime: true });

  stop();
  jest.advanceTimersByTime(3 * 60 * 60 * 1000);
  expect(strike).toHaveBeenCalledTimes(2);
});

test("bedtime goes from eleven at night to seven in the morning", () => {
  expect([22, 23, 0, 6, 7, 12].map(isBedtime)).toEqual([false, true, true, true, false, false]);
});
