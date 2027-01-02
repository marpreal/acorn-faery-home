import React from "react";
import board from "../../../../assets/images/kitchen/board.webp";
import carrier from "../../../../assets/images/kitchen/carrier.webp";
import kitchen from "../../../../assets/images/kitchen/kitchen.webp";
import mole from "../../../../assets/images/kitchen/mole.webp";
import moleArm from "../../../../assets/images/kitchen/mole-arm.webp";
import moleScold from "../../../../assets/images/kitchen/mole-scold.webp";
import moleTaste from "../../../../assets/images/kitchen/mole-taste.webp";
import moleWipe from "../../../../assets/images/kitchen/mole-wipe.webp";
import mouseWalk from "../../../../assets/images/kitchen/mouse-walk.webp";
import mouseWave from "../../../../assets/images/kitchen/mouse-wave.webp";
import pie from "../../../../assets/images/kitchen/pie.webp";
import squirrel from "../../../../assets/images/kitchen/squirrel.webp";
import squirrelRun from "../../../../assets/images/kitchen/squirrel-run.webp";
import squirrelSneak from "../../../../assets/images/kitchen/squirrel-sneak.webp";
import Actor, { useStory } from "../../../Actor/Actor";
import Burrow from "./Burrow";
import "./Kitchen.css";

const POSES = {
  mole: { chop: [mole], taste: [moleTaste], wipe: [moleWipe], scold: [moleScold] },
  mouse: { carry: [carrier], walk: [mouseWalk], wave: [mouseWave] },
  peeper: { peek: [squirrel] },
  thief: { sneak: [squirrelSneak], run: [squirrelRun] },
  pie: { there: [pie] },
};

// Out of sight behind the roots, or below the window
const OUT = 1.7;
const DOWN = 1;
// The thief comes along the floor and jumps on the table
const FLOOR = 0.42;

const BEGINNING = {
  mole: { pose: "chop", motion: "nibble" },
  mouse: { pose: "walk", x: OUT, flip: true },
  peeper: { pose: "peek", y: DOWN },
  thief: { pose: "sneak", x: 1.5, y: FLOOR },
  pie: { pose: "gone" },
};

const CHOP = { pose: "chop", motion: "nibble", flip: false, x: 0 };
// He is not in the middle of his picture, so it moves as he turns
const TURNED = { flip: true, x: 0.19 };
const FACING = { flip: false, x: 0 };
const PEEK = { y: 0.12, over: 0.5 };
const HIDE = { y: DOWN, over: 0.25 };

// Everything that can happen in a visit: [second, who, what changes]
const STORIES = [
  // A carrot is stolen from under his nose
  [
    [2, "peeper", PEEK],
    [3.2, "peeper", { flip: true }],
    [4.4, "peeper", HIDE],
    [5.2, "thief", { x: 0.66, over: 1.2, motion: "walk" }],
    [6.7, "thief", { x: 0, y: 0, over: 0.4 }],
    [7.1, "thief", { motion: "breathe" }],
    [5.6, "mole", { pose: "wipe", motion: "nibble" }],
    [7.9, "thief", { x: -0.28, over: 0.5, motion: "nibble" }],
    [8.9, "thief", { pose: "run", motion: "run", x: 0.5, y: FLOOR, over: 0.45 }],
    [9.35, "thief", { x: OUT, over: 1 }],
    [9.5, "mole", { pose: "scold", motion: "shake", ...TURNED }],
    [11.6, "mole", { motion: "breathe", ...FACING }],
    [12.4, "mole", { motion: "shake", ...TURNED }],
    [13.4, "mole", CHOP],
    [14.6, "peeper", PEEK],
    [16.4, "peeper", { motion: "shake" }],
    [17.8, "peeper", { ...HIDE, motion: "breathe" }],
  ],
  // The pie arrives, and somebody smells it
  [
    [1.8, "mouse", { pose: "carry", motion: "walk", x: 0, over: 3 }],
    [4.8, "mouse", { motion: "breathe", over: 0 }],
    [5.4, "mole", { pose: "taste", motion: "nibble" }],
    [5.7, "mouse", { pose: "wave", motion: "hop", flip: false }],
    [5.7, "pie", { pose: "there", motion: "breathe" }],
    [7, "mouse", { motion: "breathe" }],
    [7.6, "peeper", { ...PEEK, motion: "sway" }],
    [8.6, "mole", CHOP],
    [9.2, "mouse", { pose: "walk", motion: "walk", x: OUT, over: 2.6 }],
    [12.4, "peeper", { motion: "shake" }],
    [13.4, "mole", { pose: "scold", motion: "shake" }],
    [14, "peeper", { ...HIDE, motion: "breathe" }],
    [15.6, "mole", { pose: "wipe", motion: "nibble" }],
    [17.6, "mole", CHOP],
  ],
  // The cook eats more than he cooks
  [
    [1.6, "mole", { pose: "taste", motion: "nibble" }],
    [3.8, "mole", CHOP],
    [4.6, "mouse", { pose: "walk", motion: "walk", x: 0.1, over: 2.4 }],
    [7, "mouse", { pose: "wave", motion: "breathe", flip: false, over: 0 }],
    [7.2, "mole", { pose: "taste", motion: "nibble" }],
    [8.6, "mouse", { motion: "shake" }],
    [9.4, "mole", { pose: "scold", motion: "shake", ...TURNED }],
    [10.2, "mouse", { pose: "walk", motion: "run", x: OUT, over: 1.1 }],
    [11.6, "mole", { pose: "wipe", motion: "nibble", ...FACING }],
    [12.6, "peeper", PEEK],
    [14, "mole", { pose: "taste", motion: "nibble" }],
    [15.2, "peeper", { motion: "shake" }],
    [16.2, "mole", CHOP],
    [17, "peeper", { ...HIDE, motion: "breathe" }],
  ],
];

// Under the pantry: a mole cooks, a mouse brings things and a squirrel takes them
const Scene = () => {
  const now = useStory(BEGINNING, STORIES);
  const isChopping = now.mole.pose === "chop";
  return (
    <>
      <img src={kitchen} alt="" className="burrow__room" />
      <span className="burrow__glow kitchen__fire" />
      <span className="kitchen__window">
        <Actor name="kitchen__peeper" poses={POSES.peeper} now={now.peeper} />
      </span>
      <Actor name="kitchen__mole" poses={POSES.mole} now={now.mole} />
      <img src={kitchen} alt="" className="burrow__room kitchen__table" />
      <Actor name="kitchen__pie" poses={POSES.pie} now={now.pie} />
      <img src={board} alt="" className="kitchen__board" />
      {isChopping && (
        <>
          <span className="kitchen__mole">
            <img src={moleArm} alt="" className="kitchen__arm" />
          </span>
          <span className="kitchen__chips">
            <i />
            <i />
            <i />
          </span>
        </>
      )}
      <span className="burrow__floor kitchen__floor">
        <Actor name="kitchen__thief" poses={POSES.thief} now={now.thief} />
        <Actor name="kitchen__mouse" poses={POSES.mouse} now={now.mouse} />
      </span>
    </>
  );
};

const Kitchen = () => (
  <Burrow name="kitchen">
    <Scene />
  </Burrow>
);

export default Kitchen;
