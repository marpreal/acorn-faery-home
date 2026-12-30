import React from "react";
import { useBedtime } from "../../Cuckoo/hours";
import arm from "../../../assets/images/honey-jar/arm.webp";
import bear from "../../../assets/images/honey-jar/bear.webp";
import body from "../../../assets/images/honey-jar/body.webp";
import drip from "../../../assets/images/honey-jar/drip.webp";
import lid from "../../../assets/images/honey-jar/lid.webp";
import nightcap from "../../../assets/images/honey-jar/nightcap.webp";
import paw from "../../../assets/images/honey-jar/paw.webp";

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

// The pictures are painted by design/honey-jar/paint.py, which also says where
// each one goes. The bear hides behind the jar, so it only shows once it climbs
// above the rim.
export const HoneyJar = () => {
  const isSleepy = useBedtime();
  return (
    <svg className="honey-jar" viewBox="0 0 288 528" aria-hidden="true">
      <image className="honey-jar__lid" href={lid} x="66" y="-8" width="156" height="68" />
      <image className="honey-jar__arm" href={arm} x="60" y="-20" width="46" height="126" />
      <g className={`honey-jar__bear ${isSleepy ? "honey-jar__bear--sleepy" : ""}`}>
        <image href={bear} x="74" y="6" width="108" height="150" />
        <g className="honey-jar__eyes" fill="#2e1708">
          <circle cx="111" cy="52" r="3.8" />
          <circle cx="145" cy="52" r="3.8" />
          <circle cx="110" cy="50.8" r="1.1" fill="#fff" />
          <circle cx="144" cy="50.8" r="1.1" fill="#fff" />
        </g>
        {isSleepy && <image href={nightcap} x="70" y="-36" width="100" height="76" />}
      </g>
      <image href={body} x="-4" y="50" width="296" height="482" />
      <image className="honey-jar__drip" href={drip} x="20" y="34" width="254" height="180" />
      <g className="honey-jar__paws">
        <image className="honey-jar__waving-paw" href={paw} x="74" y="32" width="36" height="36" />
        <image href={paw} x="146" y="32" width="36" height="36" />
      </g>
    </svg>
  );
};
