import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { FIRST_VISIT, NEXT_VISIT } from "./Burrow";
import Kitchen from "./Kitchen";
import Library from "./Library";

const isThere = () => screen.queryByTestId("burrow") !== null;
const wait = (time) => act(() => jest.advanceTimersByTime(time));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test.each([
  ["kitchen", Kitchen],
  ["library", Library],
])("the animals of the %s come now and then, and leave when shooed", (_, Room) => {
  render(<Room />);
  wait(FIRST_VISIT - 1);
  expect(isThere()).toBe(false);
  wait(1);
  expect(isThere()).toBe(true);
  fireEvent.click(screen.getByTestId("burrow"));
  expect(isThere()).toBe(false);
  wait(NEXT_VISIT);
  expect(isThere()).toBe(true);
});
