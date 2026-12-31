import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import loadingGif from "../../../../../../assets/images/image29.gif";
import { RECIPES_URL } from "../../recipeUtils";
import RecipeBook from "./RecipeBook";
import MouseKitchen from "../MouseKitchen/MouseKitchen";
import { closeRecipe } from "../../PantrySign";
import "../../../wood.css";
import "../../Recipes.css";

const RecipeDetail = () => {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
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

  useEffect(() => closeRecipe, []);

  const backLink = (
    <Link to="/recipes" className="wood-plaque">
      All Recipes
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

  return (
    <main className="pantry pantry--reading">
      <RecipeBook key={recipe._id} recipe={recipe}>
        {backLink}
      </RecipeBook>
      <MouseKitchen />
    </main>
  );
};

export default RecipeDetail;
