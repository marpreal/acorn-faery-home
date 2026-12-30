import { render, screen } from "@testing-library/react";
import App from "./App";

beforeAll(() => {
  // jsdom cannot play audio
  jest.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

test("the homepage links to every section", () => {
  render(<App />);
  ["Books", "Recipes", "Diary"].forEach((name) =>
    expect(screen.getByRole("link", { name: new RegExp(name) })).toBeInTheDocument()
  );
});
