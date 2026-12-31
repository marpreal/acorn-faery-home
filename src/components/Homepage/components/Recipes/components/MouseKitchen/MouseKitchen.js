import React, { useEffect, useState } from "react";
import baker from "../../../../../../assets/images/mice/baker.webp";
import carrier from "../../../../../../assets/images/mice/carrier.webp";
import kitchen from "../../../../../../assets/images/mice/kitchen.webp";
import squirrel from "../../../../../../assets/images/mice/squirrel.webp";
import "./MouseKitchen.css";

export const FIRST_VISIT = 10 * 1000;
export const NEXT_VISIT = 75 * 1000;

// The mice that live under the pantry. Every now and then their kitchen pops up
// in a corner: a pie comes out of the oven and somebody smells it at the window.
const MouseKitchen = () => {
  const [visits, setVisits] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) return undefined;
    const timer = setTimeout(() => setIsOpen(true), visits ? NEXT_VISIT : FIRST_VISIT);
    return () => clearTimeout(timer);
  }, [isOpen, visits]);

  if (!isOpen) return null;

  const leave = () => {
    setIsOpen(false);
    setVisits((count) => count + 1);
  };

  return (
    <div
      className="mouse-kitchen"
      aria-hidden="true"
      data-testid="mouse-kitchen"
      title="Shoo!"
      onClick={leave}
      onAnimationEnd={(event) => event.target === event.currentTarget && leave()}
    >
      <img src={kitchen} alt="" className="mouse-kitchen__room" />
      <span className="mouse-kitchen__fire" />
      <span className="mouse-kitchen__window">
        <img src={squirrel} alt="" />
      </span>
      <span className="mouse-kitchen__baker">
        <img src={baker} alt="" />
      </span>
      <img src={kitchen} alt="" className="mouse-kitchen__room mouse-kitchen__table" />
      <span className="mouse-kitchen__floor">
        <span className="mouse-kitchen__carrier">
          <img src={carrier} alt="" />
        </span>
      </span>
    </div>
  );
};

export default MouseKitchen;
