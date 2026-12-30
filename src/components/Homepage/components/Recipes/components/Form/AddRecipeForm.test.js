import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddRecipeForm from "./AddRecipeForm";

test("saves what was typed, spaces and lines included", () => {
  const onSave = jest.fn();
  render(<AddRecipeForm initialRecipe={{}} onSave={onSave} onClose={() => {}} />);

  userEvent.type(screen.getByLabelText(/title/i), "Acorn tea");
  userEvent.selectOptions(screen.getByLabelText(/category/i), "drinks");
  userEvent.type(screen.getByLabelText(/ingredients/i), "2 cups water{enter}1 acorn");
  userEvent.type(screen.getByLabelText(/instructions/i), "Boil it all");
  userEvent.click(screen.getByRole("button", { name: /save/i }));

  expect(Object.fromEntries(onSave.mock.calls[0][0])).toEqual({
    title: "Acorn tea",
    category: "drinks",
    ingredients: "2 cups water\n1 acorn",
    instructions: "Boil it all",
  });
});

test("fills in the recipe being edited and shows save errors", () => {
  const recipe = {
    _id: "1",
    title: "Bread",
    category: "side",
    ingredients: ["- flour\r\n- water"],
    instructions: ["1. Mix"],
  };
  const onSave = (_, onError) => onError("Could not save");
  render(<AddRecipeForm initialRecipe={recipe} onSave={onSave} onClose={() => {}} />);

  expect(screen.getByLabelText(/ingredients/i)).toHaveValue("- flour\n- water");
  fireEvent.submit(screen.getByRole("dialog"));
  expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
});
