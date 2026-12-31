import React, { useCallback, useEffect, useState } from "react";
import cups from "../../../../assets/images/pantry/cups.webp";
import cup from "../../../../assets/images/pantry/cup.webp";
import honey from "../../../../assets/images/pantry/honey.webp";
import ladle from "../../../../assets/images/pantry/ladle.webp";
import pan from "../../../../assets/images/pantry/pan.webp";
import plate from "../../../../assets/images/pantry/plate.webp";
import saucepan from "../../../../assets/images/pantry/saucepan.webp";
import spoon from "../../../../assets/images/pantry/spoon.webp";
import teapot from "../../../../assets/images/pantry/teapot.webp";
import whisk from "../../../../assets/images/pantry/whisk.webp";
import { rattleOnArrival, rattlePans } from "./kitchenSound";

// Painted by design/pantry-sign/paint.py
const SHELF = [teapot, plate, honey, cups];
const HOOKS = [spoon, pan, whisk, cup, ladle, saucepan];

// Coming back from a recipe is not entering the kitchen again
let closedAt = -Infinity;
export const closeRecipe = () => {
  closedAt = performance.now();
};

const PantrySign = () => {
  // Counts the rattles, so that each one starts the swing again
  const [rattles, setRattles] = useState(0);
  const swing = useCallback(() => setRattles((count) => count + 1), []);

  useEffect(() => {
    if (performance.now() - closedAt < 500) return undefined;
    return rattleOnArrival(swing);
  }, [swing]);

  const things = (pictures) =>
    pictures.map((picture, i) => (
      <img
        key={`${picture}-${rattles}`}
        src={picture}
        alt=""
        className={picture === cup ? "is-short" : undefined}
        style={{ "--i": i }}
      />
    ));

  return (
    <header
      className={`pantry__sign${rattles ? " is-rattling" : ""}`}
      onClick={() => {
        rattlePans();
        swing();
      }}
    >
      <div className="pantry__shelf" aria-hidden="true">
        {things(SHELF)}
      </div>
      <h1>The Acorn Pantry</h1>
      <p>Recipes from a small forest kitchen</p>
      <div className="pantry__hooks" aria-hidden="true">
        {things(HOOKS)}
      </div>
    </header>
  );
};

export default PantrySign;
