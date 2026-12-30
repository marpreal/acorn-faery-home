import React from "react";

const BEES = ["one", "two", "three", "four"];

const Bee = ({ name }) => (
  <span className={`bee bee--${name}`}>
    <svg viewBox="0 0 48 40">
      <g className="bee__wings" fill="#fffdf2" fillOpacity="0.8" stroke="#8a6a3a" strokeWidth="0.8">
        <ellipse cx="20" cy="11" rx="6" ry="10" transform="rotate(-24 20 11)" />
        <ellipse cx="28" cy="11" rx="6" ry="10" transform="rotate(16 28 11)" />
      </g>
      <ellipse cx="22" cy="25" rx="14" ry="9.5" fill="#f3b02c" />
      <path d="M16 16.6q-4 8.4 0 16.8l4.6 1q-4-9.4 0-18.8zM26 15.9q-3.4 9 0 18.2l4.4-1.4q-3-7.7 0-15.3z" fill="#3a2010" />
      <circle cx="36" cy="23" r="6.5" fill="#4a2a14" />
      <circle cx="38" cy="22" r="1.5" fill="#fff" />
      <path d="M37 17q1-6 5-7M40 18.5q2-4 5.5-4" fill="none" stroke="#3a2010" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  </span>
);

// Honey running down from the top edge, and bees flying around it
const HoneyScene = () => (
  <div className="honey-scene" aria-hidden="true">
    <svg className="honey-scene__drip" viewBox="0 0 600 90" preserveAspectRatio="none">
      <defs>
        <linearGradient id="honey-drip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd268" />
          <stop offset="0.6" stopColor="#f0a020" />
          <stop offset="1" stopColor="#c96f08" />
        </linearGradient>
      </defs>
      <path
        d="M0 0H600V16C588 16 588 40 576 40S566 18 550 18 536 70 522 70 510 20 490 20 470 32 458 32 446 16 420 16 400 54 386 54 374 18 350 18 326 28 312 28 296 16 276 16 262 84 246 84 232 20 212 20 192 38 180 38 168 16 144 16 124 60 110 60 98 18 78 18 58 30 46 30 32 16 18 16 8 24 0 24Z"
        fill="url(#honey-drip)"
      />
    </svg>
    <i className="honey-drop honey-drop--one" />
    <i className="honey-drop honey-drop--two" />
    <i className="honey-drop honey-drop--three" />
    {BEES.map((name) => (
      <Bee key={name} name={name} />
    ))}
  </div>
);

export default HoneyScene;
