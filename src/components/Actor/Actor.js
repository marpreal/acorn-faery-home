import React, { useEffect, useRef, useState } from "react";
import "./Actor.css";

export const isStill = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

export const randomOf = (list, last) => {
  const others = list.filter((item) => item !== last);
  return others[Math.floor(Math.random() * others.length)] || last;
};

// Somebody painted in several poses, all of them in the same place of pictures
// of the same size. `poses` has the pictures of each one: when there are two,
// they take turns, like the steps of a walk. `now` is what it is doing:
//   pose, motion: one of Actor.css, flip: looks the other way
//   x, y: how far from its place, in parts of its own size
//   over: seconds that it takes to get there
const Actor = ({ name, poses, now }) => {
  const { pose, motion = "breathe", flip, x = 0, y = 0, over = 0 } = now;
  const bodyRef = useRef(null);

  // Gathers itself before each new pose, so that it is not just another picture
  useEffect(() => {
    if (isStill()) return;
    bodyRef.current.animate?.(
      [{ transform: "scale(1.06, 0.92)" }, { transform: "scale(0.98, 1.03)" }, { transform: "none" }],
      { duration: 260, easing: "ease-out" }
    );
  }, [pose, flip]);

  return (
    <span
      className={`actor ${name}`}
      style={{ transform: `translate(${x * 100}%, ${y * 100}%)`, transitionDuration: `${over}s` }}
    >
      <span className="actor__side" style={flip ? { transform: "scaleX(-1)" } : undefined}>
        <span className="actor__body" ref={bodyRef}>
          <span className={`actor__motion actor__motion--${motion}`}>
            {Object.entries(poses).map(([key, pictures]) =>
              pictures.map((picture, index) => (
                <img
                  key={picture}
                  src={picture}
                  alt=""
                  data-pose={key}
                  className={`${key === pose ? "" : "actor__hidden"} ${
                    pictures.length > 1 ? `actor__turn actor__turn--${index}` : ""
                  }`}
                />
              ))
            )}
          </span>
        </span>
      </span>
    </span>
  );
};

let lastStory = null;

// Plays one of the stories, never the same twice in a row. Each one is a list of
// [second, who, what changes in what it is doing].
export const useStory = (beginning, stories) => {
  const [cast, setCast] = useState(beginning);

  useEffect(() => {
    if (isStill()) return undefined;
    lastStory = randomOf(stories, lastStory);
    const timers = lastStory.map(([second, who, change]) =>
      setTimeout(
        () => setCast((current) => ({ ...current, [who]: { ...current[who], ...change } })),
        second * 1000
      )
    );
    return () => timers.forEach(clearTimeout);
  }, [stories]);

  return cast;
};

export default Actor;
