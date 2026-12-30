// The notes of a tiny music box, one little tune for each thing that comes out
const TUNES = {
  leaves: [659.25, 587.33, 523.25, 440],
  rain: [880, 783.99, 880, 659.25],
  snow: [1046.5, 1318.51, 1174.66, 1567.98],
  fireflies: [587.33, 880, 739.99, 1174.66],
  stars: [783.99, 1174.66, 987.77, 1567.98],
  sunshine: [523.25, 659.25, 783.99, 1046.5],
  note: [659.25, 783.99, 1046.5, 1318.51],
};
const CLICKS = 11;
let context;

const click = (at, volume) => {
  const length = Math.round(context.sampleRate * 0.03);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 6;
  const cog = context.createBufferSource();
  const wood = context.createBiquadFilter();
  const gain = context.createGain();
  cog.buffer = buffer;
  wood.type = "bandpass";
  wood.frequency.value = 1500 + Math.random() * 500;
  wood.Q.value = 2;
  gain.gain.value = volume;
  cog.connect(wood).connect(gain).connect(context.destination);
  cog.start(at);
};

const pluck = (pitch, at) =>
  [[1, 0.07, 1.3], [3, 0.012, 0.4]].forEach(([multiple, volume, length]) => {
    const tooth = context.createOscillator();
    const gain = context.createGain();
    tooth.frequency.value = pitch * multiple;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tooth.connect(gain).connect(context.destination);
    tooth.start(at);
    tooth.stop(at + length);
  });

// The cogs while it turns, and the tune when it stops
export const playCrank = (turn, seconds) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  context = context || new AudioContext();
  if (context.state === "suspended") context.resume();
  const start = context.currentTime + 0.03;
  for (let i = 0; i < CLICKS; i++) click(start + (seconds * i) / CLICKS, i % 2 ? 0.22 : 0.35);
  TUNES[turn].forEach((pitch, i) => pluck(pitch, start + seconds + i * 0.17));
};
