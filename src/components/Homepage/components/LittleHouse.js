import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import acorn from "../../../assets/images/houses/acorn.webp";
import acornDoor from "../../../assets/images/houses/acorn-door.webp";
import teapot from "../../../assets/images/houses/teapot.webp";
import teapotDoor from "../../../assets/images/houses/teapot-door.webp";
import toadstool from "../../../assets/images/houses/toadstool.webp";
import toadstoolDoor from "../../../assets/images/houses/toadstool-door.webp";
import "./LittleHouse.css";

const HOUSES = {
  acorn: { walls: acorn, door: acornDoor },
  teapot: { walls: teapot, door: teapotDoor },
  toadstool: { walls: toadstool, door: toadstoolDoor },
};

// Time for the door to swing open before leaving, for taps without hover
const OPENING = 420;

// The way back to the home page: a little house, a different one
// in each section, whose door opens
const LittleHouse = ({ house = "toadstool" }) => {
  const { walls, door } = HOUSES[house];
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
      className={`little-house little-house--${house} ${isOpening ? "little-house--open" : ""}`}
      aria-label="Back to Homepage"
      onClick={enter}
    >
      <img src={walls} alt="" />
      <img src={door} alt="" className="little-house__door" />
      <span className="little-house__sign">Home</span>
      <span className="little-house__smoke" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </Link>
  );
};

export default LittleHouse;
