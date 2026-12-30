import { useEffect } from "react";
import { onEveryHour } from "./hours";

// "Cu-coo, cu-coo": [start, length, pitch], a falling third sung twice
const NOTES = [
  [0, 0.26, 659.25],
  [0.36, 0.52, 523.25],
  [1.2, 0.26, 659.25],
  [1.56, 0.7, 523.25],
];
// A soft wooden flute: the note itself and a little of its overtones
const OVERTONES = [
  [1, 1],
  [2, 0.16],
  [3, 0.07],
];
const VOLUME = 0.22;

export const singCuckoo = (context) => {
  const start = context.currentTime + 0.05;
  NOTES.forEach(([offset, length, pitch]) => {
    OVERTONES.forEach(([multiple, loudness]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const from = start + offset;
      oscillator.frequency.setValueAtTime(pitch * multiple * 1.03, from);
      oscillator.frequency.exponentialRampToValueAtTime(pitch * multiple, from + 0.06);
      gain.gain.setValueAtTime(0.0001, from);
      gain.gain.exponentialRampToValueAtTime(VOLUME * loudness, from + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, from + length);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(from);
      oscillator.stop(from + length + 0.05);
    });
  });
};

// The bird on the clock sings on the hour. Browsers keep pages silent until the
// first click or key press, so the sound is prepared then.
const Cuckoo = () => {
  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return undefined;
    let context;
    const prepare = () => {
      context = context || new AudioContext();
      if (context.state === "suspended") context.resume();
    };
    const stop = onEveryHour(({ isOnTime }) => {
      if (isOnTime && context?.state === "running") singCuckoo(context);
    });
    window.addEventListener("pointerdown", prepare);
    window.addEventListener("keydown", prepare);
    return () => {
      stop();
      window.removeEventListener("pointerdown", prepare);
      window.removeEventListener("keydown", prepare);
      context?.close();
    };
  }, []);
  return null;
};

export default Cuckoo;
