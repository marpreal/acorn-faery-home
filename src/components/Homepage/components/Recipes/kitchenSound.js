// Pans, plates and spoons knocking against each other. Each thing rings with a
// few tones that are out of tune with one another, as metal and china do:
// [times the pitch, volume, seconds]
const THINGS = {
  pan: [[1, 0.5, 0.75], [2.32, 0.35, 0.5], [3.85, 0.22, 0.34], [5.41, 0.14, 0.2]],
  lid: [[1, 0.35, 1], [1.51, 0.3, 0.8], [2.76, 0.24, 0.55], [4.07, 0.14, 0.35]],
  china: [[1, 0.5, 0.26], [2.71, 0.3, 0.15], [5.15, 0.14, 0.08]],
  spoon: [[1, 0.35, 0.34], [2.76, 0.32, 0.24], [5.4, 0.18, 0.14]],
  wood: [[1, 0.9, 0.07], [2.57, 0.3, 0.04]],
};

// What falls against what: seconds, thing, pitch, volume
const CLATTER = [
  [0, "wood", 420, 0.8],
  [0.05, "pan", 540, 0.8],
  [0.13, "spoon", 2150, 0.45],
  [0.24, "china", 1750, 0.6],
  [0.33, "spoon", 2620, 0.4],
  [0.4, "pan", 705, 0.6],
  [0.47, "wood", 610, 0.6],
  [0.6, "china", 2080, 0.5],
  [0.66, "china", 1880, 0.35],
  [0.8, "lid", 830, 0.4],
  [0.93, "spoon", 2380, 0.28],
  [1.06, "lid", 835, 0.22],
  [1.17, "lid", 828, 0.14],
  [1.26, "lid", 833, 0.09],
  [1.42, "china", 2340, 0.2],
];
const VOLUME = 0.13;
const LENGTH = 2.2;

let context;
let quietAt = 0;

const getContext = () => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (AudioContext) context = context || new AudioContext();
  return context;
};

const knock = (audio, out, at, thing, pitch, volume) => {
  THINGS[thing].forEach(([times, loudness, length]) => {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = pitch * times;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loudness * volume, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + length);
  });
  // The knock itself
  const size = Math.round(audio.sampleRate * 0.018);
  const buffer = audio.createBuffer(1, size, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 5;
  const hit = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  hit.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = Math.min(pitch * 2.2, 5000);
  filter.Q.value = 0.8;
  gain.gain.value = volume * 0.7;
  hit.connect(filter).connect(gain).connect(out);
  hit.start(at);
};

// Never twice the same: the pieces fall a little sooner or later, higher or lower
export const playClatter = (audio, start) => {
  const out = audio.createGain();
  out.gain.value = VOLUME;
  out.connect(audio.destination);
  CLATTER.forEach(([at, thing, pitch, volume]) =>
    knock(
      audio,
      out,
      start + at + Math.random() * 0.03,
      thing,
      pitch * (0.97 + Math.random() * 0.06),
      volume * (0.8 + Math.random() * 0.3)
    )
  );
};

export const rattlePans = () => {
  const audio = getContext();
  if (!audio) return;
  if (audio.state !== "running") audio.resume();
  // One clatter at a time
  if (audio.currentTime < quietAt) return;
  quietAt = audio.currentTime + LENGTH;
  playClatter(audio, audio.currentTime + 0.04);
};

// Browsers keep a page silent until its first click or key press. Coming from
// another section there has already been one; if not, the pans wait for it.
export const rattleOnArrival = (onRattle) => {
  const audio = getContext();
  if (!audio) return undefined;
  let gone = false;
  const wake = () => audio.resume().catch(() => {});
  const stop = () => {
    gone = true;
    window.removeEventListener("pointerdown", wake);
    window.removeEventListener("keydown", wake);
  };
  window.addEventListener("pointerdown", wake);
  window.addEventListener("keydown", wake);
  audio
    .resume()
    .then(() => {
      if (gone) return;
      stop();
      rattlePans();
      onRattle();
    })
    .catch(() => {});
  return stop;
};
