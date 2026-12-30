import React, { useCallback, useEffect, useRef, useState } from "react";
import acorn from "../../../../../assets/images/image18.png";
import "./AcornScroll.css";

// A scrolling box whose bar is a twig: an acorn rolls down it and leaves
// sprout behind. `page` identifies the content: a new one starts at the top.
const AcornScroll = ({ label, page, className = "", children }) => {
  const root = useRef(null);
  const box = useRef(null);
  const content = useRef(null);
  const track = useRef(null);
  const [isLong, setIsLong] = useState(false);

  // Written straight to the style: rendering all the books on each step is slow
  const update = useCallback(() => {
    const { scrollTop, scrollHeight, clientHeight } = box.current;
    const hidden = scrollHeight - clientHeight;
    const progress = hidden > 1 ? Math.min(1, Math.max(0, scrollTop / hidden)) : 0;
    root.current.style.setProperty("--progress", progress);
    root.current.style.setProperty("--above", `${Math.min(28, scrollTop)}px`);
    root.current.style.setProperty("--below", `${Math.max(0, Math.min(28, hidden - scrollTop))}px`);
    setIsLong(hidden > 1);
  }, []);

  useEffect(() => {
    box.current.scrollTop = 0;
    update();
  }, [page, update]);

  useEffect(() => {
    update();
    if (!window.ResizeObserver) return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(box.current);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [update]);

  const roll = (event) => {
    const { top, height } = track.current.getBoundingClientRect();
    const { scrollHeight, clientHeight } = box.current;
    box.current.scrollTop = ((event.clientY - top) / height) * (scrollHeight - clientHeight);
  };

  return (
    <div ref={root} className={`acorn-scroll ${isLong ? "acorn-scroll--long" : ""} ${className}`}>
      <div ref={box} className="acorn-scroll__box" onScroll={update} tabIndex={0} role="region" aria-label={label}>
        <div ref={content}>{children}</div>
      </div>
      {/* Only for the pointer: the keyboard already scrolls the box */}
      <div
        className="acorn-scroll__bar"
        aria-hidden="true"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          roll(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && roll(event)}
      >
        <div className="acorn-scroll__twig" />
        <div className="acorn-scroll__twig acorn-scroll__twig--leaves" />
        <div ref={track} className="acorn-scroll__track">
          <img src={acorn} alt="" draggable="false" />
        </div>
      </div>
    </div>
  );
};

export default AcornScroll;
