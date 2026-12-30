import { render } from "@testing-library/react";
import StoryText from "./StoryText";

const show = (text) => render(<StoryText text={text} />).container;

test("keeps the text and decorates its capitals", () => {
  const text = "Érase una vez Marta,\nque vio a Totoro en el BOSQUE. Ñandú.";
  const page = show(text);
  expect(page.textContent).toBe(text);
  expect(page.querySelector(".story__initial").textContent).toBe("É");
  const capitals = [...page.querySelectorAll(".story__capital")];
  expect(capitals.map((letter) => letter.textContent)).toEqual(["M", "T", "B", "Ñ"]);
});

test("text that does not start with a letter has no initial", () => {
  const page = show("🍄 Hola");
  expect(page.textContent).toBe("🍄 Hola");
  expect(page.querySelector(".story__initial")).toBeNull();
});
