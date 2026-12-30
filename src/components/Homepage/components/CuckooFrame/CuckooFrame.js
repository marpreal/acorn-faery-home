import React, { useEffect, useState } from "react";
import frameImage from "../../../../assets/images/container07.png";
import { callCuckoo } from "../../../Cuckoo/Cuckoo";
import Crank from "../Crank/Crank";
import { handAngles } from "./handAngles";
import "./CuckooFrame.css";

const MINUTE = 60 * 1000;

// Moves on with each minute, and catches up when the page is seen again
const useTime = () => {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const tick = () => {
      clearTimeout(timer);
      setTime(new Date());
      timer = setTimeout(tick, MINUTE - (Date.now() % MINUTE) + 20);
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return time;
};

// The wooden frame with the cuckoo. The hands of its clock tell the real time,
// in the coordinates of the picture, whose own hands were painted over.
const CuckooFrame = () => {
  const { hour, minute } = handAngles(useTime());

  return (
    <div className="cuckoo-frame">
      <Crank>
        <img src={frameImage} alt="" />
        <svg className="cuckoo-frame__hands" viewBox="0 0 1440 897" aria-hidden="true">
          <g transform="translate(741.8 196)" stroke="#2b2022" strokeWidth="0.9" strokeLinejoin="round">
            <path transform={`rotate(${hour})`} d="M-2 0L-1.500 -21C-3 -23 -5.500 -25 -5.800 -27L0 -38 5.800 -27C5.500 -25 3 -23 1.500 -21L2 0Z" fill="#4a3b3d" />
            <path transform={`rotate(${minute})`} d="M-1.800 0L-1.200 -34C-2.500 -35.500 -4.500 -37 -4.800 -39L0 -51 4.800 -39C4.500 -37 2.500 -35.500 1.200 -34L1.800 0Z" fill="#544446" />
            <circle r="7.600" fill="#43363a" strokeWidth="1.300" />
            <circle cx="-1.600" cy="-1.800" r="3.600" fill="#6d5c60" stroke="none" />
          </g>
        </svg>
      </Crank>
      <button type="button" onClick={callCuckoo} aria-label="Make the cuckoo sing" />
    </div>
  );
};

export default CuckooFrame;
