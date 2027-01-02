import React, { useEffect, useState } from "react";
import "./Burrow.css";

export const FIRST_VISIT = 10 * 1000;
export const NEXT_VISIT = 75 * 1000;

// Every now and then a room of the small animals that live under the house pops
// up in a corner for a while. Its picture and its animals go inside.
const Burrow = ({ name, children }) => {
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
      className={`burrow ${name}`}
      aria-hidden="true"
      data-testid="burrow"
      title="Shoo!"
      onClick={leave}
      onAnimationEnd={(event) => event.target === event.currentTarget && leave()}
    >
      {children}
    </div>
  );
};

export default Burrow;
