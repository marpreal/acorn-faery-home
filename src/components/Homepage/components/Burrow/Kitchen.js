import React from "react";
import board from "../../../../assets/images/kitchen/board.webp";
import carrier from "../../../../assets/images/kitchen/carrier.webp";
import kitchen from "../../../../assets/images/kitchen/kitchen.webp";
import mole from "../../../../assets/images/kitchen/mole.webp";
import moleArm from "../../../../assets/images/kitchen/mole-arm.webp";
import squirrel from "../../../../assets/images/kitchen/squirrel.webp";
import Burrow from "./Burrow";
import "./Kitchen.css";

// Under the pantry: a mole chops carrots, a mouse brings a pie and somebody
// smells it at the window
const Kitchen = () => (
  <Burrow name="kitchen">
    <img src={kitchen} alt="" className="burrow__room" />
    <span className="burrow__glow kitchen__fire" />
    <span className="kitchen__window">
      <img src={squirrel} alt="" />
    </span>
    <span className="kitchen__mole">
      <img src={mole} alt="" />
    </span>
    <img src={kitchen} alt="" className="burrow__room kitchen__table" />
    <img src={board} alt="" className="kitchen__board" />
    <span className="kitchen__mole">
      <img src={moleArm} alt="" className="kitchen__arm" />
    </span>
    <span className="kitchen__chips">
      <i />
      <i />
      <i />
    </span>
    <span className="burrow__floor kitchen__floor">
      <span className="burrow__walker kitchen__carrier">
        <img src={carrier} alt="" />
      </span>
    </span>
  </Burrow>
);

export default Kitchen;
