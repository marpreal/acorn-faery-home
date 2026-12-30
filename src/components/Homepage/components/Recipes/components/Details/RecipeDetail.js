import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import loadingGif from "../../../../../../assets/images/image29.gif";
import squirrels from "../../../../../../assets/images/food-background.jpg";
import {
  RECIPES_URL,
  getCategory,
  imageUrl,
  parseIngredients,
  parseSteps,
} from "../../recipeUtils";
import "../../Recipes.css";

const RecipeDetail = () => {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setPhotoFailed(false);
    axios
      .get(`${RECIPES_URL}/${id}`)
      .then(({ data }) => !ignore && setRecipe(data))
      .catch((error) => {
        console.error("Error fetching recipe:", error);
        if (!ignore) setRecipe(null);
      })
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id]);

  const backLink = (
    <Link to="/recipes" className="pantry-button">
      Back to Recipes
    </Link>
  );

  if (loading || !recipe) {
    return (
      <main className="pantry pantry--centered">
        <div className="pantry__message" role="status">
          {loading && <img src={loadingGif} alt="" />}
          <p>{loading ? "Finding the right page..." : "This page is missing from the book."}</p>
        </div>
        {!loading && backLink}
      </main>
    );
  }

  const category = getCategory(recipe.category);
  const steps = parseSteps(recipe.instructions);
  const hasPhoto = recipe.image && !photoFailed;
  // Numbering carries on from one section to the next
  let stepNumber = 1;

  return (
    <main className="pantry">
      <article className="book">
        <header className="book__title">
          <p>
            <span aria-hidden="true">{category.icon}</span> {category.label}
          </p>
          <h1>{recipe.title}</h1>
        </header>

        <section className="book__page book__page--left">
          <h2>Ingredients</h2>
          {parseIngredients(recipe.ingredients).map((section, sectionIndex) => (
            <div key={sectionIndex}>
              {section.heading && <h3>{section.heading}</h3>}
              <ul className="book__ingredients">
                {section.items.map((item, index) => (
                  <li key={index}>
                    <label>
                      <input type="checkbox" />
                      <span>{item}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <img
            src={hasPhoto ? imageUrl(recipe.image) : squirrels}
            alt={hasPhoto ? recipe.title : ""}
            className={hasPhoto ? "book__photo" : "book__drawing"}
            onError={() => setPhotoFailed(true)}
          />
        </section>

        <section className="book__page">
          <h2>Instructions</h2>
          {steps.map((section, sectionIndex) => {
            const start = stepNumber;
            stepNumber += section.items.length;
            return (
              <div key={sectionIndex}>
                {section.heading && <h3>{section.heading}</h3>}
                <ol
                  className="book__steps"
                  start={start}
                  style={{ counterReset: `step ${start - 1}` }}
                >
                  {section.items.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ol>
              </div>
            );
          })}
        </section>
      </article>
      <nav className="pantry__actions">{backLink}</nav>
    </main>
  );
};

export default RecipeDetail;
