import { useEffect } from "react";
import { onEveryHour } from "./hours";

// "Cu-coo, cu-coo": [start, length, pitch], a falling third sung twice
const NOTES = [
  [0, 0.17, 587.33],
  [0.3, 0.36, 466.16],
  [1.15, 0.17, 587.33],
  [1.45, 0.42, 466.16],
];
// A stopped wooden pipe, like those of the clocks: hardly any overtones
const OVERTONES = [
  [1, 1],
  [2, 0.03],
  [3, 0.06],
];
const VOLUME = 0.16;
const BREATH = 0.1;
const ECHO = 0.35;

// Random air for the breath, and fading away for the echo of a wooden room
const noise = (context, seconds, fade) => {
  const length = Math.round(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** fade;
  return buffer;
};

// Swells like a bellows, holds and lets go, instead of ringing like a bell
const blow = (gain, from, length, volume) => {
  gain.setValueAtTime(0, from);
  gain.linearRampToValueAtTime(volume, from + 0.045);
  gain.linearRampToValueAtTime(volume * 0.85, from + length);
  gain.setTargetAtTime(0, from + length, 0.035);
};

export const singCuckoo = (context) => {
  const start = context.currentTime + 0.05;

  const out = context.createGain();
  const softener = context.createBiquadFilter();
  softener.type = "lowpass";
  softener.frequency.value = 2400;
  const echo = context.createConvolver();
  echo.buffer = noise(context, 1.1, 4);
  const echoVolume = context.createGain();
  echoVolume.gain.value = ECHO;
  out.connect(softener).connect(context.destination);
  softener.connect(echo).connect(echoVolume).connect(context.destination);

  const air = noise(context, 0.7, 0);
  NOTES.forEach(([offset, length, pitch]) => {
    const from = start + offset;
    const end = from + length + 0.25;

    OVERTONES.forEach(([multiple, loudness]) => {
      const pipe = context.createOscillator();
      const volume = context.createGain();
      // The pitch rises as the bellows fill and sags as they empty
      pipe.frequency.setValueAtTime(pitch * multiple * 0.95, from);
      pipe.frequency.linearRampToValueAtTime(pitch * multiple, from + 0.05);
      pipe.frequency.setValueAtTime(pitch * multiple, from + length);
      pipe.frequency.linearRampToValueAtTime(pitch * multiple * 0.96, end);
      blow(volume.gain, from, length, VOLUME * loudness);
      pipe.connect(volume).connect(out);
      pipe.start(from);
      pipe.stop(end);
    });

    const breath = context.createBufferSource();
    const mouth = context.createBiquadFilter();
    const breathVolume = context.createGain();
    breath.buffer = air;
    mouth.type = "bandpass";
    mouth.frequency.value = pitch * 2;
    mouth.Q.value = 1.5;
    blow(breathVolume.gain, from, length, VOLUME * BREATH);
    breath.connect(mouth).connect(breathVolume).connect(out);
    breath.start(from);
    breath.stop(end);
  });
};

const CALL = "cuckoo";

// For the clocks that can be pressed
export const callCuckoo = () => window.dispatchEvent(new Event(CALL));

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
    let quietAt = 0;
    const answer = () => {
      prepare();
      // One song at a time
      if (context.currentTime < quietAt) return;
      quietAt = context.currentTime + 2.2;
      singCuckoo(context);
    };
    window.addEventListener(CALL, answer);
    window.addEventListener("pointerdown", prepare);
    window.addEventListener("keydown", prepare);
    return () => {
      stop();
      window.removeEventListener(CALL, answer);
      window.removeEventListener("pointerdown", prepare);
      window.removeEventListener("keydown", prepare);
      context?.close();
    };
  }, []);
  return null;
};

export default Cuckoo;
