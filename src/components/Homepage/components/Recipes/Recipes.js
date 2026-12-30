import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import acorn from "../../../../assets/images/image18.png";
import loadingGif from "../../../../assets/images/image29.gif";
import { usePassword } from "../../../Password/PasswordContext";
import PasswordPrompt from "../../../Password/PasswordPrompt";
import AddRecipeForm from "./components/Form/AddRecipeForm";
import {
  CATEGORIES,
  RECIPES_URL,
  countItems,
  getCategory,
  parseIngredients,
  parseSteps,
} from "./recipeUtils";
import "./Recipes.css";

const RecipeCard = ({ recipe, onEdit, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const category = getCategory(recipe.category);

  return (
    <li className="recipe-card">
      <img src={acorn} alt="" className="recipe-card__pin" />
      <Link to={`/recipes/${recipe._id}`} className="recipe-card__link">
        <span className="recipe-card__icon" aria-hidden="true">
          {category.icon}
        </span>
        <h2>{recipe.title}</h2>
        <p>
          {countItems(parseIngredients(recipe.ingredients))} ingredients,{" "}
          {countItems(parseSteps(recipe.instructions))} steps
        </p>
      </Link>
      <div className="recipe-card__foot">
        {confirming ? (
          <>
            <span>Delete it?</span>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                onDelete();
              }}
            >
              Yes
            </button>
            <button type="button" onClick={() => setConfirming(false)}>
              No
            </button>
          </>
        ) : (
          <>
            <span>{category.label}</span>
            <button type="button" onClick={onEdit} aria-label={`Edit ${recipe.title}`}>
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${recipe.title}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
};

const Recipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [notice, setNotice] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  // null: closed, {}: new recipe, recipe: editing it
  const [formRecipe, setFormRecipe] = useState(null);
  const { isAuthenticated, showPasswordPrompt, isPasswordPromptVisible } =
    usePassword();

  useEffect(() => {
    axios
      .get(RECIPES_URL)
      .then(({ data }) => {
        setRecipes(data);
        setStatus("ready");
      })
      .catch((error) => {
        console.error("Error fetching recipes data:", error);
        setStatus("error");
      });
  }, []);

  const withPassword = (action) =>
    isAuthenticated ? action() : showPasswordPrompt(action);

  const saveRecipe = (formData, onError) =>
    withPassword(async () => {
      const id = formRecipe._id;
      try {
        const { data } = await axios({
          method: id ? "put" : "post",
          url: id ? `${RECIPES_URL}/${id}` : RECIPES_URL,
          data: formData,
        });
        setRecipes((previous) =>
          id
            ? previous.map((recipe) => (recipe._id === id ? data : recipe))
            : [...previous, data]
        );
        setFormRecipe(null);
      } catch (error) {
        console.error("Error saving recipe:", error);
        onError("The recipe could not be saved. Please try again.");
      }
    });

  const deleteRecipe = (id) =>
    withPassword(async () => {
      setNotice("");
      try {
        await axios.delete(`${RECIPES_URL}/${id}`);
        setRecipes((previous) => previous.filter((recipe) => recipe._id !== id));
      } catch (error) {
        console.error("Error deleting recipe:", error);
        setNotice("The recipe could not be deleted. Please try again.");
      }
    });

  const visibleRecipes = recipes.filter(
    (recipe) => !selectedCategory || recipe.category === selectedCategory
  );

  return (
    <main className="pantry">
      <header className="pantry__sign">
        <h1>The Acorn Pantry</h1>
        <p>Recipes from a small forest kitchen</p>
      </header>

      <div className="pantry__filters" role="group" aria-label="Filter by category">
        {[{ id: "", label: "All", icon: "🍄" }, ...CATEGORIES].map(
          ({ id, label, icon }) => (
            <button
              key={label}
              type="button"
              aria-pressed={selectedCategory === id}
              onClick={() => setSelectedCategory(id)}
            >
              <span aria-hidden="true">{icon}</span> {label}
            </button>
          )
        )}
      </div>

      {notice && (
        <p className="pantry__message" role="alert">
          {notice}
        </p>
      )}

      {status === "loading" && (
        <div className="pantry__message" role="status">
          <img src={loadingGif} alt="" />
          <p>Lighting the stove... it can take a whole minute, I'm so sorry!</p>
        </div>
      )}
      {status === "error" && (
        <p className="pantry__message" role="alert">
          The pantry door is stuck. Reload the page to try again.
        </p>
      )}
      {status === "ready" && visibleRecipes.length === 0 && (
        <p className="pantry__message">Nothing on this shelf yet.</p>
      )}

      <ul className="pantry__cards">
        {visibleRecipes.map((recipe) => (
          <RecipeCard
            key={recipe._id}
            recipe={recipe}
            onEdit={() => setFormRecipe(recipe)}
            onDelete={() => deleteRecipe(recipe._id)}
          />
        ))}
      </ul>

      <nav className="pantry__actions">
        <Link to="/" className="pantry-button pantry-button--quiet">
          Back to Homepage
        </Link>
        <button
          type="button"
          className="pantry-button"
          onClick={() => withPassword(() => setFormRecipe({}))}
        >
          Add Recipe
        </button>
      </nav>

      {formRecipe && (
        <AddRecipeForm
          initialRecipe={formRecipe}
          onSave={saveRecipe}
          onClose={() => setFormRecipe(null)}
        />
      )}
      {isPasswordPromptVisible && <PasswordPrompt />}
    </main>
  );
};

export default Recipes;
