import React from "react";
import drawings from "./drawings.json";
// The drawings keep the English name some recipes had: { new: old }
import translated from "./translatedDrawings.json";
import { getCategory } from "./recipeUtils";

// For recipes without a drawing of their own: the first that sounds alike
const ALIKE = [
  [/brownie|chocolate cake|bizcocho de choco/, "bizcocho-de-chocolate-negro"],
  [/cheesecake|tarta de queso/, "hazelnut-cheesecake"],
  [/muffin|cupcake|magdalena/, "blueberry-muffins"],
  [/matcha/, "white-chocolate-matcha-cookies"],
  [/cookie|galleta/, "galletas-de-mantequilla-tostada-y-chocolate"],
  [/tortita|pancake|crepe/, "tortitas-esponjosas"],
  [/gofre|waffle/, "gofres"],
  [/donut|donette|rosquilla/, "donettes-saludables"],
  [/bundt|rosco/, "bundt-cake-de-castana"],
  [/barrita|\bbars?\b/, "strawberry-crumble-bars"],
  [/banana|platano/, "chocolate-chip-banana-bread"],
  [/\bbuns?\b|bollo/, "bilberry-buns"],
  [/\broll/, "cinnamon-rolls"],
  [/pizza/, "masa-de-pizza"],
  [/empanad/, "empanada-de-trigo-con-pisto"],
  [/tarta|\btart\b|\bpie\b/, "tarta-de-frutos-rojos-con-crumble"],
  [/\bpan\b|bread|hogaza/, "no-knead-sourdough-bread"],
  [/bizcocho|cake|loaf/, "bizcocho-saludable"],
  [/sopa|soup|caldo|crema de|stew|guiso/, "caldo-de-huesos-con-ajo"],
  [/sandwich|bocadillo/, "gourmet-grilled-cheese-and-quick-tomato-soup"],
  [/tostada|toast/, "tostadas-al-horno"],
  [/wrap|burrito|taco/, "wrap-con-base-de-zanahoria"],
  [/hummus|dip\b|pate/, "baba-ganoush"],
  [/seta|champi|mushroom/, "champinones-rellenos-de-almogrote"],
];

export const toSlug = (title) =>
  title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const findDrawing = (title = "") => {
  const slug = translated[toSlug(title)] || toSlug(title);
  if (drawings.includes(slug)) return slug;
  const words = slug.replace(/-/g, " ");
  return ALIKE.find(([pattern]) => pattern.test(words))?.[1] || null;
};

const RecipeDrawing = ({ recipe, className }) => {
  const drawing = findDrawing(recipe.title);
  if (!drawing) {
    return (
      <span className={className} aria-hidden="true">
        {getCategory(recipe.category).icon}
      </span>
    );
  }
  return (
    <img
      src={`${process.env.PUBLIC_URL}/recipe-drawings/${drawing}.webp`}
      alt=""
      loading="lazy"
      className={`${className} recipe-drawing`}
    />
  );
};

export default RecipeDrawing;
