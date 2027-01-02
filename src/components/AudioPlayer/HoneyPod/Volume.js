import React, { useEffect, useRef } from "react";
import { SpeakerWaveIcon, SpeakerXMarkIcon } from "@heroicons/react/24/solid";
import { useAudioPlayer } from "../AudioPlayerContext";

// A whole turn of the wheel goes from silence to full volume
const FULL_TURN = 2 * Math.PI;
// How far a finger slides before it is turning the wheel and not pressing it
const SLIDE = 0.2;
const NOTCH = 0.05;

// iPhones only change the volume with their own buttons
export const canSetVolume = (() => {
  const audio = document.createElement("audio");
  audio.volume = 0.5;
  return audio.volume === 0.5;
})();

const angleAt = (wheel, { clientX, clientY }) => {
  const { left, top, width, height } = wheel.getBoundingClientRect();
  return Math.atan2(clientY - top - height / 2, clientX - left - width / 2);
};

// Sliding around the wheel, or scrolling on it, turns the volume as on an iPod
export const useVolumeWheel = (isEnabled) => {
  const { setVolume } = useAudioPlayer();
  const wheelRef = useRef(null);
  const slide = useRef(null);
  const justTurned = useRef(false);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!isEnabled) return undefined;
    // React cannot stop the page from scrolling, a direct listener can
    const handleScroll = (event) => {
      event.preventDefault();
      if (event.deltaY) setVolume((volume) => volume - Math.sign(event.deltaY) * NOTCH);
    };
    wheel.addEventListener("wheel", handleScroll, { passive: false });
    return () => wheel.removeEventListener("wheel", handleScroll);
  }, [isEnabled, setVolume]);

  const stop = () => {
    slide.current = null;
  };

  return {
    ref: wheelRef,
    onPointerDown: (event) => {
      justTurned.current = false;
      if (!isEnabled || event.button > 0) return;
      slide.current = { angle: angleAt(wheelRef.current, event), turned: 0 };
    },
    onPointerMove: (event) => {
      if (!slide.current) return;
      const angle = angleAt(wheelRef.current, event);
      // The short way round, also when crossing the left side
      const step = Math.atan2(
        Math.sin(angle - slide.current.angle),
        Math.cos(angle - slide.current.angle)
      );
      slide.current.angle = angle;
      slide.current.turned += step;
      if (!justTurned.current) {
        if (Math.abs(slide.current.turned) < SLIDE) return;
        justTurned.current = true;
        wheelRef.current.setPointerCapture?.(event.pointerId);
      }
      setVolume((volume) => volume + step / FULL_TURN);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: () => {
      if (!justTurned.current) stop();
    },
    // Letting go over a button is not pressing it
    onClickCapture: (event) => {
      if (!justTurned.current) return;
      justTurned.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
};

const Volume = () => {
  const { volume, setVolume } = useAudioPlayer();
  const beforeMute = useRef(1);
  const percent = Math.round(volume * 100);

  const toggleMute = () => {
    if (volume) beforeMute.current = volume;
    setVolume(volume ? 0 : beforeMute.current);
  };

  return (
    <div className="honeypod__progress honeypod__volume">
      <button type="button" onClick={toggleMute} aria-pressed={!volume} aria-label="Mute">
        {volume ? <SpeakerWaveIcon /> : <SpeakerXMarkIcon />}
      </button>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={percent}
        onChange={({ target }) => setVolume(Number(target.value) / 100)}
        aria-label="Volume"
        aria-valuetext={`${percent}%`}
        style={{ "--played": `${percent}%` }}
      />
    </div>
  );
};

export default Volume;
