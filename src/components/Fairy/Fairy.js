import React from "react";
import "./Fairy.css";

// A little fairy who hovers while the server wakes up
const Fairy = ({ children }) => (
  <div className="fairy" role="status">
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <linearGradient id="fairy-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e4f6ff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#b7dcf0" stopOpacity="0.85" />
          <stop offset="1" stopColor="#d9c1ee" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <g fill="#f0bd3f" stroke="#a87413" strokeWidth="0.7">
          <path className="fairy__spark" style={{ animationDelay: "0.00s" }} transform="translate(24 38) scale(1)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-0.37s" }} transform="translate(14 66) scale(0.7)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-0.74s" }} transform="translate(34 92) scale(0.8)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-1.11s" }} transform="translate(140 96) scale(0.7)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-1.48s" }} transform="translate(150 60) scale(0.9)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-1.85s" }} transform="translate(52 18) scale(0.7)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
          <path className="fairy__spark" style={{ animationDelay: "-2.22s" }} transform="translate(122 124) scale(0.8)" d="M0 -7L1.8 -1.8 7 0 1.8 1.8 0 7-1.800 1.800-7 0-1.800-1.800Z" />
      </g>
      <g className="fairy__body" strokeLinejoin="round" strokeLinecap="round">
        <g className="fairy__wings" fill="url(#fairy-wing)" stroke="#5f7fa8" strokeWidth="1.500">
          <path d="M78 76C62 40 34 24 24 40C16 56 44 80 78 80Z" />
          <path d="M78 82C52 80 34 94 42 108C52 118 72 104 80 86Z" />
          <path d="M82 76C98 40 126 24 136 40C144 56 116 80 82 80Z" />
          <path d="M82 82C108 80 126 94 118 108C108 118 88 104 80 86Z" />
          <path d="M74 75C58 62 44 50 34 46M74 77C60 72 48 66 38 60M86 75C102 62 116 50 126 46M86 77C100 72 112 66 122 60" fill="none" strokeWidth="0.900" opacity="0.7" />
        </g>
        <g className="fairy__legs">
          <path d="M75 108L73 128M85 108L88 126" stroke="#8a5a34" strokeWidth="7.500" />
          <path d="M75 108L73 128M85 108L88 126" stroke="#fbd9b5" strokeWidth="5" />
          <path d="M70 126C70 134 66 136 63 137C68 140 77 138 77 127Z" fill="#4d6130" stroke="#2f3f1a" strokeWidth="1.500" />
          <path d="M84 125C85 133 89 135 95 134C94 129 92 126 91 124Z" fill="#4d6130" stroke="#2f3f1a" strokeWidth="1.500" />
        </g>
        <path d="M71 80L60 92" stroke="#8a5a34" strokeWidth="6.500" />
        <path d="M71 80L60 92" stroke="#fbd9b5" strokeWidth="4.200" />
        <path d="M72 74C70 88 62 100 58 108L67 106 71 114 79 108 87 114 92 106 102 108C98 100 90 88 88 74Z" fill="#7f9a45" stroke="#2f3f1a" strokeWidth="1.800" />
        <path d="M80 78V104M75 86L70 100M85 86L90 100" stroke="#4d6130" strokeWidth="1.300" fill="none" />
        <path d="M71 88Q80 93 90 88" stroke="#b23a2a" strokeWidth="3" fill="none" />
        <g className="fairy__wand">
          <path d="M106 74L120 54" stroke="#7a4d24" strokeWidth="2.600" />
          <path d="M122 40L125 48 133 49 127 55 129 63 122 58.500 115 63 117 55 111 49 119 48Z" fill="#ffd95e" stroke="#a87413" strokeWidth="1.500" />
          <path d="M89 80L106 74" stroke="#8a5a34" strokeWidth="6.500" />
          <path d="M89 80L106 74" stroke="#fbd9b5" strokeWidth="4.200" />
        </g>
        <circle cx="80" cy="23" r="9" fill="#a5522a" stroke="#5a2a10" strokeWidth="1.800" />
        <path d="M56 54C52 30 66 24 80 24S108 30 104 54C106 66 100 72 96 72H64C60 72 54 66 56 54Z" fill="#a5522a" stroke="#5a2a10" strokeWidth="1.800" />
        <path d="M61 56L50 51 61 63M99 56L110 51 99 63" fill="#fbd9b5" stroke="#8a5a34" strokeWidth="1.500" />
        <ellipse cx="80" cy="56" rx="20" ry="18.500" fill="#fde3c6" stroke="#8a5a34" strokeWidth="1.500" />
        <path d="M60 54C60 38 70 34 80 34S100 38 100 54C94 50 90 44 88 40C82 48 70 52 60 54Z" fill="#b9622f" stroke="#5a2a10" strokeWidth="1.300" />
        <g fill="#3b2314">
          <ellipse cx="72.500" cy="58" rx="2.500" ry="3.400" />
          <ellipse cx="88" cy="58" rx="2.500" ry="3.400" />
        </g>
        <circle cx="73.400" cy="56.800" r="0.900" fill="#fff" />
        <circle cx="88.900" cy="56.800" r="0.900" fill="#fff" />
        <ellipse cx="67.500" cy="64" rx="3.300" ry="2" fill="#f0967c" opacity="0.7" />
        <ellipse cx="92.500" cy="64" rx="3.300" ry="2" fill="#f0967c" opacity="0.7" />
        <path d="M76.500 65.500Q80.200 69 84 65.500" fill="none" stroke="#8f3a24" strokeWidth="1.500" />
        <g stroke="#7a2f2a" strokeWidth="0.800">
          <path d="M66 35C63 31 66 27 69 30C71 26 75 29 73 33C75 37 70 39 69 36C66 39 63 37 66 35Z" fill="#e2708a" />
          <circle cx="69.500" cy="33.300" r="1.700" fill="#ffd95e" />
        </g>
      </g>
    </svg>
    <p>{children}</p>
  </div>
);

export default Fairy;
