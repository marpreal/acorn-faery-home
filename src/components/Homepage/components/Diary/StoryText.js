import React from "react";

const COLORS = ["red", "blue", "gold"];

// The first letter becomes an illuminated initial, and the words that start
// with a capital get it in red, blue or gold, like in old storybooks.
const StoryText = ({ text }) => {
  let capitals = 0;
  const pieces = text.split(/(\p{L}[\p{L}\p{M}]*)/u).map((piece, index) => {
    const first = [...piece][0] || "";
    if (index === 1 && !text.slice(0, piece.length).search(/\p{L}/u)) {
      return (
        <React.Fragment key={index}>
          <span className="story__initial">{first.toUpperCase()}</span>
          {piece.slice(first.length)}
        </React.Fragment>
      );
    }
    if (!/\p{Lu}/u.test(first)) return piece;
    const color = COLORS[capitals++ % COLORS.length];
    return (
      <React.Fragment key={index}>
        <span className={`story__capital story__capital--${color}`}>{first}</span>
        {piece.slice(first.length)}
      </React.Fragment>
    );
  });

  return <p className="story">{pieces}</p>;
};

export default StoryText;
