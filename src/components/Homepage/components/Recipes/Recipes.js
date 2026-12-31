import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import acorn from "../../../../assets/images/image18.png";
import loadingGif from "../../../../assets/images/image29.gif";
import { usePassword } from "../../../Password/PasswordContext";
import RecipeDrawing from "./RecipeDrawing";
import AddRecipeForm from "./components/Form/AddRecipeForm";
import {
  CATEGORIES,
  FAVORITES,
  RECIPES_URL,
  countItems,
  favoritesFirst,
  getCategory,
  isOnShelf,
  parseIngredients,
  parseSteps,
} from "./recipeUtils";
import { searchRecipes } from "./searchRecipes";
import "./Recipes.css";
import LittleHouse from "../LittleHouse";
import PantrySign from "./PantrySign";
import MouseKitchen from "./components/MouseKitchen/MouseKitchen";

const RecipeCard = ({ recipe, onEdit, onDelete, onFavorite }) => {
  const [confirming, setConfirming] = useState(false);
  const category = getCategory(recipe.category);

  return (
    <li className="recipe-card">
      <img src={acorn} alt="" className="recipe-card__pin" />
      <Link to={`/recipes/${recipe._id}`} className="recipe-card__link">
        <RecipeDrawing recipe={recipe} className="recipe-card__icon" />
        <h2>{recipe.title}</h2>
        <p>
          {countItems(parseIngredients(recipe.ingredients))} ingredients,{" "}
          {countItems(parseSteps(recipe.instructions))} steps
        </p>
      </Link>
      <button
        type="button"
        className="recipe-card__heart"
        aria-pressed={Boolean(recipe.favorite)}
        aria-label={`${recipe.title}, favourite`}
        title={recipe.favorite ? "Take off the favourites" : "Add to the favourites"}
        onClick={onFavorite}
      >
        <svg viewBox="0 0 32 30" aria-hidden="true">
          <path d="M16 27C7 20 2 15 3 9C4 2 13 1 16 8C19 1 28 2 29 9C30 15 25 20 16 27Z" />
          <path className="recipe-card__shine" d="M7 11Q7 6 11 6" />
        </svg>
      </button>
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

// Kept while a recipe is open, so that coming back shows the same search
const lastSearch = { query: "", category: "" };

const Recipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [notice, setNotice] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(lastSearch.category);
  const [query, setQuery] = useState(lastSearch.query);
  // null: closed, {}: new recipe, recipe: editing it
  const [formRecipe, setFormRecipe] = useState(null);
  const { isAuthenticated, showPasswordPrompt } = usePassword();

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

  useEffect(() => {
    lastSearch.query = query;
    lastSearch.category = selectedCategory;
  }, [query, selectedCategory]);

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
        if (!id) {
          setQuery("");
          setSelectedCategory("");
        }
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

  const toggleFavorite = ({ _id, favorite }) =>
    withPassword(async () => {
      setNotice("");
      try {
        const { data } = await axios.put(`${RECIPES_URL}/${_id}`, { favorite: !favorite });
        setRecipes((previous) => previous.map((recipe) => (recipe._id === _id ? data : recipe)));
      } catch (error) {
        console.error("Error saving the favourite:", error);
        setNotice("The favourite could not be saved. Please try again.");
      }
    });

  const isSearching = query.trim() !== "";
  const foundRecipes = searchRecipes(favoritesFirst(recipes), query);
  const visibleRecipes = foundRecipes.filter((recipe) => isOnShelf(recipe, selectedCategory));

  return (
    <main className="pantry">
      <PantrySign />

      <div className="pantry__search" role="search">
        <span aria-hidden="true">🔍</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder="Banana, chocolate, bread..."
          aria-label="Search recipes by name or ingredient"
          autoComplete="off"
          enterKeyHint="search"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} aria-label="Clear the search">
            ✕
          </button>
        )}
      </div>

      <div className="pantry__filters" role="group" aria-label="Filter by category">
        {[
          { id: "", label: "All", icon: "🍄" },
          { id: FAVORITES, label: "Favourites", icon: "❤️" },
          ...CATEGORIES,
        ].map(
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
      {status === "ready" && (
        <p className="pantry__count" role="status">
          {isSearching &&
            visibleRecipes.length > 0 &&
            `${visibleRecipes.length} ${visibleRecipes.length === 1 ? "recipe" : "recipes"} found`}
        </p>
      )}
      {status === "ready" && visibleRecipes.length === 0 && (
        <div className="pantry__message">
          <p>
            {isSearching
              ? `No recipe with “${query.trim()}” on ${
                  selectedCategory ? "this shelf" : "any shelf"
                }.`
              : "Nothing on this shelf yet."}
          </p>
          {isSearching && foundRecipes.length > 0 && (
            <button type="button" onClick={() => setSelectedCategory("")}>
              Look on all the shelves ({foundRecipes.length})
            </button>
          )}
        </div>
      )}

      <ul className="pantry__cards">
        {visibleRecipes.map((recipe) => (
          <RecipeCard
            key={recipe._id}
            recipe={recipe}
            onEdit={() => setFormRecipe(recipe)}
            onFavorite={() => toggleFavorite(recipe)}
            onDelete={() => deleteRecipe(recipe._id)}
          />
        ))}
      </ul>

      <nav className="pantry__actions">
        <LittleHouse house="teapot" />
        <button
          type="button"
          className="pantry-button"
          onClick={() => withPassword(() => setFormRecipe({}))}
        >
          Add Recipe
        </button>
      </nav>

      <MouseKitchen />

      {formRecipe && (
        <AddRecipeForm
          initialRecipe={formRecipe}
          onSave={saveRecipe}
          onClose={() => setFormRecipe(null)}
        />
      )}
    </main>
  );
};

export default Recipes;
