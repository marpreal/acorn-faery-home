import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import MouseKitchen, { FIRST_VISIT, NEXT_VISIT } from "./MouseKitchen";

const isThere = () => screen.queryByTestId("mouse-kitchen") !== null;
const wait = (time) => act(() => jest.advanceTimersByTime(time));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("the mice come now and then, and leave when shooed", () => {
  render(<MouseKitchen />);
  wait(FIRST_VISIT - 1);
  expect(isThere()).toBe(false);
  wait(1);
  expect(isThere()).toBe(true);
  fireEvent.click(screen.getByTestId("mouse-kitchen"));
  expect(isThere()).toBe(false);
  wait(NEXT_VISIT);
  expect(isThere()).toBe(true);
});
