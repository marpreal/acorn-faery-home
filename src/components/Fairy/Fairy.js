import React from "react";
import body from "../../assets/images/fairy/body.webp";
import mushroom from "../../assets/images/fairy/mushroom.webp";
import wing from "../../assets/images/fairy/wing.webp";
import "./Fairy.css";

// Golden dust around the sprite: x, y, size
const DUST = [
  [38, 60, 2.4],
  [20, 176, 1.8],
  [60, 300, 2.2],
  [92, 22, 1.6],
  [232, 44, 2],
  [282, 120, 1.7],
  [246, 236, 2.4],
  [214, 306, 1.7],
];

// A forest sprite, on tiptoe on a mushroom, who keeps you company while the
// server wakes up. Painted by design/fairy/paint.py, which also says where each
// picture goes.
const Fairy = ({ children }) => (
  <div className="fairy" role="status">
    <svg viewBox="0 0 300 408" aria-hidden="true">
      <defs>
        <radialGradient id="fairy-glow">
          <stop offset="0" stopColor="#ffe27a" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ffc93c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffb400" stopOpacity="0" />
        </radialGradient>
      </defs>
      <image href={mushroom} x="70" y="322" width="160" height="86" />
      <g className="fairy__body">
        <image className="fairy__wing" href={wing} x="0" y="20" width="156" height="270" />
        <g transform="translate(300 0) scale(-1 1)">
          <image className="fairy__wing" href={wing} x="0" y="20" width="156" height="270" />
        </g>
        <image href={body} x="44" y="2" width="236" height="350" />
        <circle className="fairy__glow" cx="250" cy="166" r="34" fill="url(#fairy-glow)" />
      </g>
      {DUST.map(([x, y, r], index) => (
        <circle
          key={x}
          className="fairy__dust"
          style={{ animationDelay: `${index * -0.55}s` }}
          cx={x}
          cy={y}
          r={r}
        />
      ))}
    </svg>
    <p>{children}</p>
  </div>
);

export default Fairy;
