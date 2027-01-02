import React from "react";
import apeRead from "../../../../assets/images/library/ape-read.webp";
import apeShelve from "../../../../assets/images/library/ape-shelve.webp";
import apeThink from "../../../../assets/images/library/ape-think.webp";
import book from "../../../../assets/images/library/book.webp";
import frog from "../../../../assets/images/library/frog.webp";
import frogIdea from "../../../../assets/images/library/frog-idea.webp";
import frogWrite from "../../../../assets/images/library/frog-write.webp";
import frogYawn from "../../../../assets/images/library/frog-yawn.webp";
import librarian from "../../../../assets/images/library/librarian.webp";
import owl from "../../../../assets/images/library/owl.webp";
import owlAsleep from "../../../../assets/images/library/owl-asleep.webp";
import owlSide from "../../../../assets/images/library/owl-side.webp";
import porter from "../../../../assets/images/library/porter.webp";
import porterFall from "../../../../assets/images/library/porter-fall.webp";
import porterWalk from "../../../../assets/images/library/porter-walk.webp";
import room from "../../../../assets/images/library/room.webp";
import Actor, { useStory } from "../../../Actor/Actor";
import Burrow from "./Burrow";
import "./Library.css";

const POSES = {
  owl: { awake: [owl], asleep: [owlAsleep], side: [owlSide] },
  // The librarian, hanging from the beam and on the floor
  hanger: { hang: [librarian] },
  ape: { read: [apeRead], think: [apeThink], shelve: [apeShelve] },
  frog: { read: [frog], yawn: [frogYawn], write: [frogWrite], idea: [frogIdea] },
  porter: { carry: [porter], fall: [porterFall], walk: [porterWalk] },
};

// Out of sight, behind the roots
const OUT = 1.3;

const BEGINNING = {
  owl: { pose: "awake" },
  hanger: { pose: "hang", motion: "swing" },
  ape: { pose: "gone", y: -0.3 },
  frog: { pose: "read" },
  porter: { pose: "carry", x: OUT, flip: true },
};

// Letting go of the beam
const DROP = [
  ["hanger", { pose: "gone" }],
  ["ape", { pose: "think", motion: "breathe", y: 0, over: 0.3 }],
];
const dropAt = (second) => DROP.map(([who, change]) => [second, who, change]);
const START = { pose: "awake", motion: "hop" };

// Everything that can happen in a visit: [second, who, what changes]
const STORIES = [
  // So many books that they end on the floor, and wake everybody up
  [
    [1.5, "owl", { pose: "asleep", motion: "sway" }],
    [2, "porter", { x: 0, over: 3.4, motion: "walk" }],
    [3, "frog", { pose: "yawn" }],
    [4.8, "frog", { pose: "read" }],
    [5.4, "porter", { pose: "fall", motion: "shake", flip: false, over: 0 }],
    [5.6, "owl", START],
    [5.8, "frog", { pose: "idea", motion: "hop" }],
    [6.2, "porter", { motion: "sway" }],
    [6.6, "owl", { pose: "side", motion: "breathe" }],
    [7, "frog", { pose: "read", motion: "breathe" }],
    ...dropAt(7.6),
    [9.6, "ape", { pose: "shelve", motion: "nibble" }],
    [10.2, "porter", { pose: "carry", motion: "breathe" }],
    [11, "porter", { motion: "walk", x: OUT, over: 3.4 }],
    [11.8, "ape", { pose: "think", motion: "breathe" }],
    [12.6, "owl", { pose: "asleep", motion: "sway" }],
    [13.2, "ape", { pose: "read" }],
    [14, "frog", { pose: "write", motion: "nibble" }],
    [15.6, "ape", { pose: "think" }],
    [16.4, "frog", { pose: "idea", motion: "hop" }],
    [17, "ape", { pose: "read" }],
    [17.6, "frog", { pose: "write", motion: "nibble" }],
  ],
  // A busy evening: each one with its book
  [
    [0.1, "hanger", { pose: "gone" }],
    [0.1, "ape", { pose: "read", y: 0 }],
    [0.1, "frog", { pose: "write", motion: "nibble" }],
    [2.6, "owl", { pose: "side" }],
    [3.8, "frog", { pose: "idea", motion: "hop" }],
    [5, "frog", { pose: "write", motion: "nibble" }],
    [5.2, "ape", { pose: "think" }],
    [5.4, "owl", { pose: "awake" }],
    [7, "ape", { pose: "shelve", motion: "nibble" }],
    [7.6, "porter", { pose: "walk", motion: "walk", x: 0.05, over: 2.6 }],
    [9.4, "ape", { pose: "think", motion: "breathe" }],
    [10.2, "porter", { motion: "breathe", over: 0 }],
    [11, "porter", { pose: "carry", flip: false }],
    [11.2, "owl", { pose: "side" }],
    [11.8, "ape", { pose: "read" }],
    [12.2, "porter", { motion: "walk", x: OUT, over: 3.6 }],
    [13, "owl", { pose: "asleep", motion: "sway" }],
    [14, "frog", { pose: "yawn", motion: "breathe" }],
    [16, "frog", { pose: "read" }],
    [16.8, "owl", START],
    [17.6, "owl", { pose: "awake", motion: "breathe" }],
  ],
  // Sleepy afternoon, with the librarian swinging about
  [
    [1.4, "frog", { pose: "yawn" }],
    [2.2, "hanger", { x: -0.16, over: 0.9 }],
    [3.2, "frog", { pose: "read" }],
    [3.4, "owl", { pose: "asleep", motion: "sway" }],
    [4.8, "hanger", { x: 0.1, over: 1 }],
    [5.6, "porter", { motion: "walk", x: 0.1, over: 3.4 }],
    [6.8, "frog", { pose: "write", motion: "nibble" }],
    [8, "hanger", { x: -0.1, over: 0.9 }],
    [9, "porter", { motion: "sway", over: 0 }],
    [9.4, "owl", START],
    [10.2, "owl", { pose: "side", motion: "breathe" }],
    [10.6, "frog", { pose: "yawn", motion: "breathe" }],
    [11.4, "porter", { flip: false }],
    ...dropAt(12),
    [12.2, "porter", { motion: "walk", x: OUT, over: 3.2 }],
    [12.6, "frog", { pose: "idea", motion: "hop" }],
    [13.8, "frog", { pose: "read", motion: "breathe" }],
    [14.2, "ape", { pose: "read" }],
    [15, "owl", { pose: "asleep", motion: "sway" }],
    [16, "frog", { pose: "yawn" }],
    [17, "ape", { pose: "think" }],
    [17.8, "frog", { pose: "read" }],
  ],
];

// Inside a hollow tree: the librarian puts the books in order, a frog studies,
// an owl nods off on the roof and a mole brings more books than it can carry
const Scene = () => {
  const now = useStory(BEGINNING, STORIES);
  return (
    <>
      <Actor name="library__owl" poses={POSES.owl} now={now.owl} />
      <img src={room} alt="" className="burrow__room" />
      <span className="burrow__glow library__lantern" />
      <Actor name="library__hanger" poses={POSES.hanger} now={now.hanger} />
      {/* They fly from the arm of the librarian to the shelf */}
      {now.hanger.pose === "hang" && (
        <>
          <img src={book} alt="" className="library__book" />
          <img src={book} alt="" className="library__book library__book--second" />
        </>
      )}
      <Actor name="library__ape" poses={POSES.ape} now={now.ape} />
      <span className="burrow__glow library__candle" />
      <Actor name="library__frog" poses={POSES.frog} now={now.frog} />
      <span className="burrow__floor library__floor">
        <Actor name="library__porter" poses={POSES.porter} now={now.porter} />
      </span>
    </>
  );
};

const Library = () => (
  <Burrow name="library">
    <Scene />
  </Burrow>
);

export default Library;
