import React, { useEffect, useRef } from "react";
import blueButterfly from "../../../../assets/images/crank/butterfly-blue.webp";
import goldButterfly from "../../../../assets/images/crank/butterfly-gold.webp";
import goldLeaf from "../../../../assets/images/crank/leaf-gold.webp";
import greenLeaf from "../../../../assets/images/crank/leaf-green.webp";
import orangeLeaf from "../../../../assets/images/crank/leaf-orange.webp";
import redLeaf from "../../../../assets/images/crank/leaf-red.webp";
import snowflake from "../../../../assets/images/crank/snowflake.webp";
import star from "../../../../assets/images/crank/star.webp";
import "./Weather.css";

const TURN = Math.PI * 2;
const between = (from, to) => from + Math.random() * (to - from);
// Things that leave by one side come back by the other
const wrap = (value, size, margin) => {
  const span = size + margin * 2;
  return ((((value + margin) % span) + span) % span) - margin;
};

const drawPicture = (pen, picture, x, y, width, angle = 0, squeeze = 1) => {
  if (!picture?.naturalWidth) return;
  const height = (width * picture.naturalHeight) / picture.naturalWidth;
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(squeeze, 1);
  pen.drawImage(picture, -width / 2, -height / 2, width, height);
  pen.restore();
};

const drawGlow = (pen, x, y, radius, color, strength) => {
  const glow = pen.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(255, 253, 220, ${strength})`);
  glow.addColorStop(0.18, `rgba(${color}, ${strength * 0.75})`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  pen.fillStyle = glow;
  pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

// count: how many on a 1440 x 900 page. x, y and depth go from 0 to 1;
// t is in seconds.
const KINDS = {
  leaves: {
    count: 42,
    pictures: [redLeaf, orangeLeaf, goldLeaf, greenLeaf],
    draw: (pen, { x, y, depth, phase, picture }, t, w, h) => {
      const left = x * w + Math.sin(t * 0.8 + phase) * 45 + t * 14;
      const top = y * h + t * (32 + depth * 42);
      drawPicture(pen, picture, wrap(left, w, 40), wrap(top, h, 40), 20 + depth * 22,
        phase + Math.sin(t * 0.9 + phase) * 1.1, 0.35 + 0.65 * Math.abs(Math.cos(t * 0.7 + phase)));
    },
  },
  rain: {
    count: 190,
    draw: (pen, { x, y, depth, phase }, t, w, h) => {
      const speed = 620 + depth * 520;
      const length = 12 + depth * 20;
      const top = wrap(y * h * 3 + t * speed, h, 40);
      const left = wrap(x * w - top * 0.14, w, 40);
      pen.strokeStyle = `rgba(190, 220, 235, ${0.22 + depth * 0.38})`;
      pen.lineWidth = 0.8 + depth * 1.3;
      pen.beginPath();
      pen.moveTo(left, top);
      pen.lineTo(left - length * 0.14, top + length);
      pen.stroke();
      // Some of them end in a ring on the floor
      if (depth < 0.8) return;
      const life = (t * 1.3 + phase) % 1;
      pen.strokeStyle = `rgba(200, 228, 240, ${0.5 * (1 - life)})`;
      pen.lineWidth = 1.2;
      pen.beginPath();
      pen.ellipse(x * w, h * (0.8 + y * 0.19), 16 * life + 1, 5 * life + 0.5, 0, 0, TURN);
      pen.stroke();
    },
  },
  snow: {
    count: 120,
    pictures: [snowflake],
    draw: (pen, { x, y, depth, phase, picture }, t, w, h) => {
      const left = wrap(x * w + Math.sin(t * 0.6 + phase) * 28, w, 30);
      const top = wrap(y * h + t * (20 + depth * 38), h, 30);
      if (depth > 0.62) {
        drawPicture(pen, picture, left, top, 12 + (depth - 0.62) * 44, phase + t * 0.3);
        return;
      }
      pen.fillStyle = `rgba(247, 252, 255, ${0.5 + depth * 0.6})`;
      pen.beginPath();
      pen.arc(left, top, 1.2 + depth * 3.6, 0, TURN);
      pen.fill();
    },
  },
  fireflies: {
    count: 46,
    draw: (pen, { x, y, depth, phase }, t, w, h) => {
      const left = x * w + Math.sin(t * 0.31 + phase) * 70 + Math.sin(t * 0.83 + phase * 2) * 22;
      const top = y * h + Math.cos(t * 0.27 + phase * 3) * 55 + Math.sin(t * 0.7 + phase) * 16;
      const light = Math.max(0, Math.sin(t * (0.8 + depth * 0.5) + phase * 5)) ** 1.5;
      drawGlow(pen, left, top, 14 + depth * 20, "214, 232, 84", 0.12 + light * 0.85);
    },
  },
  stars: {
    count: 62,
    pictures: [star],
    draw: (pen, { x, y, depth, phase, picture }, t, w, h) => {
      const light = 0.45 + 0.55 * Math.sin(t * (0.7 + depth) + phase) ** 2;
      const top = y * h * 0.92;
      drawGlow(pen, x * w, top, 8 + depth * 24, "255, 214, 120", light * 0.6);
      pen.globalAlpha = light;
      if (depth > 0.45) drawPicture(pen, picture, x * w, top, 8 + depth * 16, Math.sin(t * 0.4 + phase) * 0.25);
      pen.globalAlpha = 1;
    },
    // Now and then one falls
    extra: (pen, t, w, h) => {
      const life = (t % 7) / 1.3;
      if (life > 1) return;
      const night = Math.floor(t / 7);
      const left = w * (0.25 + ((night * 0.37) % 0.6)) - life * w * 0.24;
      const top = h * (0.04 + ((night * 0.23) % 0.2)) + life * h * 0.26;
      const tail = pen.createLinearGradient(left, top, left + 130, top - 76);
      tail.addColorStop(0, `rgba(255, 246, 205, ${0.9 * Math.sin(life * Math.PI)})`);
      tail.addColorStop(1, "rgba(255, 246, 205, 0)");
      pen.strokeStyle = tail;
      pen.lineWidth = 3;
      pen.beginPath();
      pen.moveTo(left, top);
      pen.lineTo(left + 130, top - 76);
      pen.stroke();
      drawGlow(pen, left, top, 18, "255, 220, 130", Math.sin(life * Math.PI));
    },
  },
  sunshine: {
    count: 64,
    pictures: [blueButterfly, goldButterfly],
    draw: (pen, { x, y, depth, phase, picture, index }, t, w, h) => {
      if (index < 9) {
        const left = wrap(x * w + t * (18 + depth * 16) * (index % 2 ? 1 : -1), w, 40);
        const top = y * h + Math.sin(t * 0.7 + phase) * 60 + Math.sin(t * 3.1 + phase) * 7;
        drawPicture(pen, picture, left, top, 30 + depth * 20, (index % 2 ? 0.5 : -0.5) + Math.sin(t + phase) * 0.2,
          0.3 + 0.7 * Math.abs(Math.sin(t * 6 + phase)));
        return;
      }
      const left = wrap(x * w + Math.sin(t * 0.2 + phase) * 40, w, 10);
      const top = wrap(y * h - t * (4 + depth * 8), h, 10);
      drawGlow(pen, left, top, 3 + depth * 7, "255, 214, 120", 0.35 + 0.4 * Math.sin(t * 0.9 + phase) ** 2);
    },
  },
};

const loadPicture = (src) => {
  const picture = new Image();
  picture.src = src;
  return picture;
};

// What falls, flies or shines over the page. It never gets in the way of the mouse.
const Weather = ({ kind }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pen = canvas.getContext?.("2d");
    if (!pen) return undefined;
    const { count, pictures = [], draw, extra } = KINDS[kind];
    const loaded = pictures.map(loadPicture);
    const things = Array.from({ length: count * 2 }, (_, index) => ({
      index,
      x: Math.random(),
      y: Math.random(),
      depth: Math.random(),
      phase: between(0, TURN),
      picture: loaded[index % loaded.length],
    }));
    let width;
    let height;
    let frame;

    const paint = (now) => {
      const t = now / 1000;
      pen.clearRect(0, 0, width, height);
      const amount = Math.min(things.length, Math.round((count * width * height) / (1440 * 900)));
      for (let i = 0; i < amount; i++) draw(pen, things[i], t, width, height);
      extra?.(pen, t, width, height);
    };
    const resize = () => {
      const sharpness = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * sharpness;
      canvas.height = height * sharpness;
      pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
      paint(0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Without movement it stays as a painting
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      loaded.forEach((picture) => (picture.onload = () => paint(0)));
    } else {
      const move = (now) => {
        paint(now);
        frame = requestAnimationFrame(move);
      };
      frame = requestAnimationFrame(move);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [kind]);

  return <canvas ref={canvasRef} className="weather" aria-hidden="true" />;
};

// The light of the room, behind the frame so that everything can still be read
export const WeatherLight = ({ kind }) => <div className={`weather-light weather-light--${kind}`} aria-hidden="true" />;

export default Weather;
