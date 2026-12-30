import React, { useCallback, useEffect, useRef, useState } from "react";
import arm from "../../../../assets/images/crank/arm.png";
import handle from "../../../../assets/images/crank/handle.png";
import { playCrank } from "./crankSound";
import ForestNote from "./ForestNote";
import { drawFortune, gatherFortunes } from "./fortunes";
import { createTurns, NOTE } from "./turns";
import Weather, { WeatherLight } from "./Weather";
import "./Crank.css";

const TURNING = 1.3;

const nextTurn = createTurns();
// Kept when going from one page with the frame to another
let lastWeather = null;

// The crank of the frame. Each turn changes the weather of the room, and one of
// them clears it up and brings a note. The frame goes inside, because the light
// is behind it and the rest in front.
const Crank = ({ children }) => {
  const [weather, setWeather] = useState(lastWeather);
  const [fortune, setFortune] = useState(null);
  const [isTurning, setIsTurning] = useState(false);
  const timer = useRef(null);
  const closeNote = useCallback(() => setFortune(null), []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const turnCrank = () => {
    if (isTurning) return;
    const turn = nextTurn();
    gatherFortunes();
    playCrank(turn, TURNING);
    setIsTurning(true);
    timer.current = setTimeout(() => {
      setIsTurning(false);
      lastWeather = turn === NOTE ? null : turn;
      setWeather(lastWeather);
      if (turn === NOTE) setFortune(drawFortune());
    }, TURNING * 1000);
  };

  return (
    <>
      {weather && <WeatherLight key={`light-${weather}`} kind={weather} />}
      {children}
      <div className={`crank ${isTurning ? "crank--turning" : ""}`} style={{ "--turning": `${TURNING}s` }}>
        <svg viewBox="0 0 1440 897" aria-hidden="true">
          <image className="crank__arm" href={arm} x="1226" y="345" width="40" height="130" />
          <image className="crank__handle" href={handle} x="1226" y="310" width="214" height="95" />
        </svg>
        <button type="button" onClick={turnCrank} aria-label="Turn the crank" title="Turn the crank" />
      </div>
      {weather && <Weather key={weather} kind={weather} />}
      {fortune && <ForestNote fortune={fortune} onClose={closeNote} />}
    </>
  );
};

export default Crank;
