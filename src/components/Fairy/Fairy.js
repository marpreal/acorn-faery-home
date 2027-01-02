import React from "react";
import forest from "../../assets/images/fairy/forest.webp";
import foxglove from "../../assets/images/fairy/foxglove.webp";
import toadstool from "../../assets/images/fairy/toadstool.webp";
import fly from "../../assets/images/fairy/fly.webp";
import giggle from "../../assets/images/fairy/laugh-1.webp";
import laugh from "../../assets/images/fairy/laugh-2.webp";
import sit from "../../assets/images/fairy/sit.webp";
import smell from "../../assets/images/fairy/smell.webp";
import stand from "../../assets/images/fairy/stand.webp";
import petals from "../../assets/images/fairy/throw-1.webp";
import throwing from "../../assets/images/fairy/throw-2.webp";
import walkOne from "../../assets/images/fairy/walk-1.webp";
import walkTwo from "../../assets/images/fairy/walk-2.webp";
import Actor from "../Actor/Actor";
import useFairy from "./useFairy";
import "./Fairy.css";

const POSES = {
  stand: [stand],
  walk: [walkOne, walkTwo],
  smell: [smell],
  petals: [petals],
  throw: [throwing],
  giggle: [giggle],
  laugh: [laugh],
  sit: [sit],
  fly: [fly],
};

// Where each petal flies to, in widths and heights of the fairy, and its size
const PETALS = Array.from({ length: 22 }, (_, index) => ({
  "--far": `${Math.round(Math.sin(index * 2.4) * 95)}%`,
  "--high": `${-12 - ((index * 37) % 34)}%`,
  "--spin": `${((index % 2) * 2 - 1) * (240 + index * 31)}deg`,
  "--size": `${0.42 + (index % 4) * 0.1}rem`,
  animationDelay: `${(index % 7) * 0.07}s`,
  animationDuration: `${1.9 + (index % 5) * 0.28}s`,
}));

// Golden lights between the trunks: left, top, in parts of the clearing
const LIGHTS = [
  [14, 30],
  [27, 62],
  [41, 22],
  [55, 48],
  [66, 16],
  [78, 38],
  [88, 60],
];

// A wild fairy who keeps you company while the server wakes up: strolls, smells
// the foxglove, throws petals, laughs, rests on a toadstool and flies. Painted
// by design/burrows/poses.py.
const Fairy = ({ children }) => {
  const { now, stageRef } = useFairy();
  return (
    <div className="fairy" role="status">
      <div className="fairy__clearing" ref={stageRef} aria-hidden="true">
        <img src={forest} alt="" className="fairy__forest" />
        {LIGHTS.map(([left, top], index) => (
          <i
            key={left}
            className="fairy__light"
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${index * -0.9}s` }}
          />
        ))}
        <img src={foxglove} alt="" className="fairy__foxglove" />
        <img
          src={toadstool}
          alt=""
          className={`fairy__toadstool ${now.pose === "sit" ? "fairy__toadstool--taken" : ""}`}
        />
        <Actor name="fairy__herself" poses={POSES} now={now} />
        {now.burst && (
          <span className="fairy__petals" style={{ transform: `translateX(${now.x * 100}%)` }}>
            {PETALS.map((style, index) => (
              <span key={index} style={style}>
                <i />
              </span>
            ))}
          </span>
        )}
      </div>
      <p>{children}</p>
    </div>
  );
};

export default Fairy;
