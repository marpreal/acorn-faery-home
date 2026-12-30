export const WEATHERS = ["leaves", "rain", "snow", "fireflies", "stars", "sunshine"];
export const NOTE = "note";

const shuffle = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

// What each turn of the crank brings. In every round all the weathers come
// once, in any order, and at some point the mouse with its note.
export const createTurns = () => {
  let round = [];
  let last;
  return () => {
    if (!round.length) {
      round = shuffle([...WEATHERS, NOTE]);
      // Never the same twice in a row
      if (round[0] === last) round.push(round.shift());
    }
    last = round.shift();
    return last;
  };
};
