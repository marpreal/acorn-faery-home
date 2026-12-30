import axios from "axios";
import { API_URL } from "../../../../api";

const SAYINGS = [
  "A borrowed book always comes home with a new smell.",
  "Someone very small is grateful for the crumbs you left.",
  "Today the kettle will boil exactly when you need it.",
  "The moss remembers where you sat. Go back soon.",
  "Keep an acorn in your pocket: it is an oak that travels.",
  "The longest path has the best mushrooms.",
  "A sleepy day is not a lost day. Ask any dormouse.",
  "Follow the smell of cinnamon and turn left.",
  "Good news is on its way, but it is coming by snail.",
  "The owl says yes. The owl always says yes to cake.",
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

let recipes = [];
let books = [];
let isAsked = false;

// Asked for with the first turn, because the server may take a while to wake up.
// Until it answers the notes only bring sayings.
export const gatherFortunes = () => {
  if (isAsked) return;
  isAsked = true;
  const ask = (path, keep) =>
    axios
      .get(`${API_URL}/${path}`)
      .then(({ data }) => Array.isArray(data) && keep(data))
      .catch(() => {
        isAsked = false;
      });
  ask("recipes", (data) => (recipes = data));
  ask("books", (data) => (books = data.filter(({ title }) => title)));
};

export const drawFortune = () => {
  const kinds = ["saying"];
  if (recipes.length) kinds.push("recipe");
  if (books.length) kinds.push("book");
  const kind = pick(kinds);
  if (kind === "recipe") return { kind, recipe: pick(recipes) };
  if (kind === "book") return { kind, book: pick(books) };
  return { kind, text: pick(SAYINGS) };
};
