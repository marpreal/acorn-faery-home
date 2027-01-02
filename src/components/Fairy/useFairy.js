import { useEffect, useRef, useState } from "react";
import { isStill, randomOf } from "../Actor/Actor";

// Places of the clearing, in widths of the fairy from its left side
const TOADSTOOL = 0.04;
const FOXGLOVE = 1.24;
const PLACES = [0.15, 0.55, 0.95, 1.5];

const STAND = { pose: "stand", motion: "breathe", y: 0, over: 0 };

const walkTo = (x, from) => {
  const over = Math.max(0.5, Math.abs(x - from) * 2.3);
  return [
    [0, { pose: "walk", motion: "walk", x, over, flip: x < from }],
    [over, STAND],
  ];
};

// What it does, one thing after another: each one gets where the fairy is and
// answers with [second, what changes]. The last second is when it ends.
export const ACTS = {
  stroll: (from) => {
    const walk = walkTo(randomOf(PLACES, from), from);
    return [...walk, [walk[1][0] + 0.9, {}]];
  },
  smell: (from) => {
    const walk = walkTo(FOXGLOVE, from);
    const there = walk[1][0];
    return [
      ...walk,
      [there + 0.3, { pose: "smell", motion: "nibble", flip: false }],
      [there + 2.7, { pose: "stand", motion: "breathe" }],
      [there + 3.3, { pose: "giggle", motion: "shake" }],
      [there + 4.5, STAND],
      [there + 5, {}],
    ];
  },
  throwPetals: () => [
    [0, { pose: "petals", motion: "breathe" }],
    [1.3, { pose: "throw", motion: "hop", burst: true }],
    [3.1, { pose: "giggle", motion: "shake", burst: false }],
    [4.3, STAND],
    [4.9, {}],
  ],
  laugh: () => [
    [0, { pose: "giggle", motion: "shake" }],
    [1.3, { pose: "laugh", motion: "shake" }],
    [2.9, { pose: "giggle", motion: "breathe" }],
    [3.6, STAND],
    [4.2, {}],
  ],
  sit: (from) => {
    const walk = walkTo(TOADSTOOL, from);
    const there = walk[1][0];
    return [
      ...walk,
      [there + 0.2, { pose: "sit", motion: "sway", flip: false }],
      [there + 5, STAND],
      [there + 5.5, {}],
    ];
  },
  fly: (from) => {
    const to = from > 0.7 ? 0.15 : 1.5;
    const flip = to < from;
    const half = (from + to) / 2;
    return [
      [0, { pose: "fly", motion: "float", flip, x: from + (half - from) * 0.4, y: -0.3, over: 0.9 }],
      [0.9, { x: half, y: -0.42, over: 1 }],
      [1.9, { x: to - (to - half) * 0.35, y: -0.3, over: 1 }],
      [2.9, { x: to, y: 0, over: 0.7 }],
      [3.6, STAND],
      [4.3, {}],
    ];
  },
};

// Petals, then a walk, so that even a short wait has something to see
const FIRST = ["throwPetals", "stroll"];

const useFairy = () => {
  const [now, setNow] = useState({ ...STAND, x: 0.55, flip: false, burst: false });
  const stageRef = useRef(null);
  const at = useRef(0.55);

  useEffect(() => {
    if (isStill()) return undefined;
    let timers = [];
    let last = null;
    const pending = [...FIRST];

    // A pose whose picture is still on its way would leave her invisible
    const isReady = () =>
      [...(stageRef.current?.querySelectorAll("img") || [])].every((image) => image.complete);

    const play = () => {
      if (!isReady()) {
        timers = [setTimeout(play, 300)];
        return;
      }
      last = pending.shift() || randomOf(Object.keys(ACTS), last);
      const steps = ACTS[last](at.current);
      timers = steps.map(([second, change], index) =>
        setTimeout(() => {
          if (change.x !== undefined) at.current = change.x;
          setNow((current) => ({ ...current, ...change }));
          if (index === steps.length - 1) play();
        }, second * 1000)
      );
    };
    timers = [setTimeout(play, 700)];
    return () => timers.forEach(clearTimeout);
  }, []);

  return { now, stageRef };
};

export default useFairy;
