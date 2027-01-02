import React from "react";
import { act, render, screen } from "@testing-library/react";
import Fairy from "./Fairy";
import { ACTS } from "./useFairy";

// What the last thing done leaves her like, from any place
const ending = (steps) => steps.reduce((now, [, change]) => ({ ...now, ...change }), {});

test.each(Object.keys(ACTS))("after %s she stands on the ground, inside the clearing", (name) => {
  [0.04, 0.55, 1.5].forEach((from) => {
    const steps = ACTS[name](from);
    const { pose, y, x = from } = ending(steps);
    expect(pose).toBe("stand");
    expect(y).toBe(0);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(1.6);
    const seconds = steps.map(([second]) => second);
    expect(seconds).toEqual([...seconds].sort((a, b) => a - b));
  });
});

test("throws petals first and keeps on doing things", () => {
  jest.useFakeTimers();
  // Nothing is loaded in the tests
  Object.defineProperty(HTMLImageElement.prototype, "complete", { value: true, configurable: true });
  const { container } = render(<Fairy>Wait</Fairy>);
  const shown = () => container.querySelector("[data-pose]:not(.actor__hidden)").dataset.pose;
  expect(screen.getByRole("status").textContent).toBe("Wait");
  expect(shown()).toBe("stand");
  act(() => jest.advanceTimersByTime(2100));
  expect(shown()).toBe("throw");
  expect(container.querySelector(".fairy__petals")).toBeTruthy();
  act(() => jest.advanceTimersByTime(3600));
  expect(shown()).toBe("walk");
  jest.useRealTimers();
});
