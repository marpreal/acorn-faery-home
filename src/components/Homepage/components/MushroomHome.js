import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./MushroomHome.css";

// Time for the door to swing open before leaving, for taps without hover
const OPENING = 420;

// The way back to the home page: a mushroom house whose door opens
const MushroomHome = () => {
  const navigate = useNavigate();
  const [isOpening, setIsOpening] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const enter = (event) => {
    // New tab, new window...: leave it to the browser
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (isOpening) return;
    setIsOpening(true);
    timer.current = setTimeout(() => navigate("/"), OPENING);
  };

  return (
    <Link
      to="/"
      className={`mushroom-home ${isOpening ? "mushroom-home--open" : ""}`}
      aria-label="Back to Homepage"
      onClick={enter}
    >
      <svg viewBox="0 0 150 150" aria-hidden="true">
        <defs>
          <radialGradient id="mushroom-cap" cx="0.38" cy="0.25" r="0.85">
            <stop offset="0" stopColor="#ef6a4a" />
            <stop offset="0.55" stopColor="#c5301f" />
            <stop offset="1" stopColor="#841912" />
          </radialGradient>
          <linearGradient id="mushroom-stem" x1="0" x2="1">
            <stop offset="0" stopColor="#d9bf8c" />
            <stop offset="0.4" stopColor="#fdf3d3" />
            <stop offset="1" stopColor="#c9a86c" />
          </linearGradient>
          <radialGradient id="mushroom-light" cx="0.5" cy="0.6" r="0.7">
            <stop offset="0" stopColor="#fff6c4" />
            <stop offset="0.6" stopColor="#ffc552" />
            <stop offset="1" stopColor="#c56a12" />
          </radialGradient>
        </defs>

        <g className="mushroom-home__smoke" fill="#fdf6dc">
          <circle cx="107" cy="-5" r="5" />
          <circle cx="112" cy="-13" r="4" />
          <circle cx="106" cy="-19" r="3" />
        </g>
        <path d="M99 44V6H114V52Z" fill="#a0694a" stroke="#4a2410" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="96" y="2" width="21" height="7" rx="2.5" fill="#7d4a2e" stroke="#4a2410" strokeWidth="2.5" />

        <ellipse cx="75" cy="138" rx="66" ry="10" fill="#4d6130" />
        <path d="M47 74C49 100 44 120 36 136Q75 146 114 136C106 120 101 100 103 74Z" fill="url(#mushroom-stem)" stroke="#6b4a2c" strokeWidth="2.5" />

        <path d="M58 138V112C58 91 92 91 92 112V138Q75 141 58 138Z" fill="url(#mushroom-light)" stroke="#4a2410" strokeWidth="3" />
        <path d="M66 139V131H84V139M71 131V124H84" fill="none" stroke="#9a5a14" strokeWidth="2" />
        <g className="mushroom-home__door">
          <path d="M59.500 137.500V112C59.500 93 90.500 93 90.500 112V137.500Q75 140 59.500 137.500Z" fill="#8a4f22" />
          <path d="M67 99.500V138M75 97V139M83 99.500V138" stroke="#5a2f0c" strokeWidth="1.5" />
          <path d="M60 108H71M60 128H71" stroke="#2f1c0c" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="86" cy="119" r="2.4" fill="#f3c75a" stroke="#5a2f0c" />
        </g>

        <path d="M9 74C9 34 40 14 75 14S141 34 141 74C141 86 112 90 75 90S9 86 9 74Z" fill="url(#mushroom-cap)" stroke="#5c120c" strokeWidth="3" />
        <path d="M14 78C32 87 118 87 136 78" fill="none" stroke="#f8dfae" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
        <g fill="#fdf3d3">
          <ellipse cx="46" cy="42" rx="11" ry="9" transform="rotate(-24 46 42)" />
          <ellipse cx="82" cy="29" rx="9" ry="6.5" />
          <ellipse cx="27" cy="66" rx="7" ry="6" />
          <ellipse cx="121" cy="62" rx="8" ry="7" />
          <ellipse cx="62" cy="70" rx="6" ry="4.500" />
          <ellipse cx="93" cy="71" rx="5" ry="3.500" />
        </g>
        <circle cx="84" cy="51" r="10" fill="url(#mushroom-light)" stroke="#4a2410" strokeWidth="3" />
        <path d="M84 41V61M74 51H94" stroke="#4a2410" strokeWidth="2" />

        <path d="M13 142Q12 132 7 127M16 142Q17 131 22 126M130 143Q129 133 124 128M134 143Q136 132 142 128" fill="none" stroke="#6f8a3d" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(-10 -25) scale(1.18)">
          <path d="M116 142V120" stroke="#5a2f0c" strokeWidth="4" />
          <path d="M98 109L134 106 141 114 134 123 98 125Z" fill="#9a5c28" stroke="#4a2410" strokeWidth="2" strokeLinejoin="round" />
          <text x="117" y="120" textAnchor="middle" fill="#fdf0c8">
            Home
          </text>
        </g>
      </svg>
    </Link>
  );
};

export default MushroomHome;
