import React from "react";
import { useBedtime } from "../../Cuckoo/hours";

// Small jar for the button that opens the player
export const JarIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M15 12C8 16 5 22 5 30C5 40 11 45 18 45H30C37 45 43 40 43 30C43 22 40 16 33 12Z" fill="#f0a020" stroke="#6b3a0c" strokeWidth="2" />
    <path d="M10 26C10 21 12 18 15 16" fill="none" stroke="#fff1bd" strokeWidth="3" strokeLinecap="round" />
    <path d="M12 9H36Q39 9 39 12.5T36 16C34 16 34 25 31.5 25S29 18 26 18 24 31 20.5 31 18 17 15 17 12 16 12 16 9 15 9 12.5 12 9 12 9Z" fill="#ffd05a" stroke="#6b3a0c" strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="14" y="3" width="20" height="7" rx="3" fill="#9a5c28" stroke="#6b3a0c" strokeWidth="1.5" />
  </svg>
);

const BEES = ["one", "two", "three", "four"];

const Bee = ({ name }) => (
  <span className={`bee bee--${name}`}>
    <svg viewBox="0 0 48 40">
      <g className="bee__wings" fill="#fffdf2" fillOpacity="0.85" stroke="#8a6a3a" strokeWidth="0.8">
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

export const Bees = () => (
  <div aria-hidden="true">
    <i className="honey-drop honey-drop--one" />
    <i className="honey-drop honey-drop--two" />
    {BEES.map((name) => (
      <Bee key={name} name={name} />
    ))}
  </div>
);

const BODY =
  "M76 62C30 84 8 130 8 214V388C8 474 42 520 96 520H192C246 520 280 474 280 388V214C280 130 258 84 212 62Z";

const FUR = { fill: "#e2a552", stroke: "#6b3a0c", strokeWidth: 2.5 };

// A greedy little bear hiding in the jar. It is drawn behind the glass, so it
// only shows once it climbs above the honey.
const Nightcap = () => (
  <g stroke="#2f3a5c" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M100 26C102 2 112 -22 124 -26 110 -30 94 -24 88 -8 98 -14 104 -12 106 -10 118 -14 150 -4 156 26Z" fill="#6f86b8" />
    <path d="M100 26C102 2 112 -22 124 -26 142 -22 154 0 156 26Z" fill="#6f86b8" />
    <path d="M118 6l2 4 4 .6-3 3 .8 4.400-3.800-2.200-3.800 2.200.8-4.400-3-3 4-.6zM138 -4l1.500 3 3.200.5-2.300 2.300.6 3.400-3-1.700-3 1.700.6-3.400-2.300-2.300 3.200-.5z" fill="#ffe9a8" stroke="none" />
    <path d="M98 20Q128 8 158 20Q163 24 159 31Q128 20 97 31Q93 24 98 20Z" fill="#fdf3d3" />
    <circle cx="87" cy="-4" r="8" fill="#fdf3d3" />
  </g>
);

const Bear = ({ isSleepy }) => (
  <g className={`honey-jar__bear ${isSleepy ? "honey-jar__bear--sleepy" : ""}`}>
    <path d="M84 150C80 96 96 70 128 70S176 96 172 150Z" {...FUR} />
    <circle cx="97" cy="30" r="13" {...FUR} />
    <circle cx="159" cy="30" r="13" {...FUR} />
    <circle cx="97" cy="31" r="6.5" fill="#b9762e" />
    <circle cx="159" cy="31" r="6.5" fill="#b9762e" />
    <path d="M128 20C156 20 170 38 170 60S152 96 128 96 86 82 86 60 100 20 128 20Z" {...FUR} />
    <path d="M121 23Q124 16 129 21Q132 15 136 23" fill="none" stroke="#6b3a0c" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="128" cy="70" rx="21" ry="16" fill="#f6d59a" />
    <g className="honey-jar__eyes" fill="#3a2010">
      <circle cx="111" cy="52" r="3.6" />
      <circle cx="145" cy="52" r="3.6" />
    </g>
    <path d="M104 43Q109 39 114 42M142 42Q147 39 152 43" fill="none" stroke="#6b3a0c" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="128" cy="62" rx="6.5" ry="4.5" fill="#3a2010" />
    <path d="M128 66V71M117 70Q121 78 128 72Q135 78 139 70" fill="none" stroke="#3a2010" strokeWidth="2" strokeLinecap="round" />
    <circle cx="100" cy="66" r="6" fill="#ee8a4a" fillOpacity="0.45" />
    <circle cx="156" cy="66" r="6" fill="#ee8a4a" fillOpacity="0.45" />
    <path d="M137 74Q144 72 145 78 146 87 142.500 87T139 80Q136 79 137 74Z" fill="#ffbe38" stroke="#b86c0c" strokeWidth="1.2" />
    {isSleepy && <Nightcap />}
  </g>
);

// Raised from behind the rim to say hello
const BearArm = () => (
  <g className="honey-jar__arm">
    <path d="M70 100V4C70 -13 95 -13 95 4V100Z" {...FUR} />
    <ellipse cx="82.5" cy="11" rx="6" ry="5" fill="#b9762e" />
    <circle cx="76" cy="1.5" r="2.2" fill="#b9762e" />
    <circle cx="82.5" cy="-1" r="2.2" fill="#b9762e" />
    <circle cx="89" cy="1.5" r="2.2" fill="#b9762e" />
  </g>
);

const BearPaws = () => (
  <g className="honey-jar__paws" {...FUR}>
    <g className="honey-jar__waving-paw">
      <path d="M80 58C78 44 84 37 92 37S106 44 104 58C102 64 82 64 80 58Z" />
      <path d="M88 60V54M96 60V54" strokeWidth="2" strokeLinecap="round" />
    </g>
    <path d="M152 58C150 44 156 37 164 37S178 44 176 58C174 64 154 64 152 58Z" />
    <path d="M160 60V54M168 60V54" strokeWidth="2" strokeLinecap="round" />
  </g>
);

// The player itself: a pot of honey overflowing from under its wooden lid
export const HoneyJar = () => (
  <svg className="honey-jar" viewBox="0 0 288 528" aria-hidden="true">
    <defs>
      <linearGradient id="jar-honey" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffc94d" />
        <stop offset="0.5" stopColor="#f0a020" />
        <stop offset="1" stopColor="#c56a08" />
      </linearGradient>
      <linearGradient id="jar-shade" x1="0" x2="1">
        <stop offset="0" stopColor="#7a3a00" stopOpacity="0.45" />
        <stop offset="0.16" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.82" stopColor="#7a3a00" stopOpacity="0" />
        <stop offset="1" stopColor="#7a3a00" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="jar-drip" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe28a" />
        <stop offset="0.55" stopColor="#ffbe38" />
        <stop offset="1" stopColor="#e88f12" />
      </linearGradient>
      <linearGradient id="jar-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c98a4b" />
        <stop offset="1" stopColor="#7d4519" />
      </linearGradient>
      <pattern id="jar-comb" width="36" height="62.4" patternUnits="userSpaceOnUse">
        <path
          d="M18 0V10.4L36 20.8V41.6L18 52V62.4M18 10.4L0 20.8V41.6L18 52"
          fill="none"
          stroke="#fff0b0"
          strokeOpacity="0.28"
          strokeWidth="2"
        />
      </pattern>
    </defs>

    <g className="honey-jar__lid">
      <g stroke="#5a2f0c" strokeWidth="3">
        <rect x="126" y="3" width="36" height="16" rx="8" fill="url(#jar-wood)" />
        <rect x="76" y="16" width="136" height="32" rx="12" fill="url(#jar-wood)" />
      </g>
      <path d="M90 27H176M108 36H198" stroke="#5a2f0c" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
    </g>
    <BearArm />
    <Bear isSleepy={useBedtime()} />

    <path d={BODY} fill="url(#jar-honey)" />
    <path d={BODY} fill="url(#jar-comb)" />
    <path d={BODY} fill="url(#jar-shade)" stroke="#6b3a0c" strokeWidth="4" />
    <path d="M24 352V220C24 160 36 122 58 98" fill="none" stroke="#fff6d2" strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" />
    <path d="M25 394V378" stroke="#fff6d2" strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" />

    <g className="honey-jar__drip">
      <path
        d="M64 44H224Q238 44 238 58C238 70 262 82 262 120 262 160 263 204 254 204S246 150 243 126 228 88 218 88 206 106 196 106 186 84 172 84 158 100 146 100 134 82 120 82 108 104 98 104 86 90 76 90 57 104 50 124 46 168 37 168 28 150 32 124 50 72 50 58Q50 44 64 44Z"
        fill="url(#jar-drip)"
        stroke="#9a5408"
        strokeWidth="2.5"
      />
      <path d="M68 54H150M164 54H176" stroke="#fffbe6" strokeWidth="5" strokeLinecap="round" />
      <path d="M253 176V190M37 146V155" stroke="#fffbe6" strokeWidth="4" strokeLinecap="round" />
    </g>
    <BearPaws />
  </svg>
);
