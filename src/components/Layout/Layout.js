import React, { Suspense, lazy, useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAudioPlayer } from "../AudioPlayer/AudioPlayerContext";
import image29 from "../../assets/images/image29.gif";
import {
  PlayIcon,
  PauseIcon,
  ForwardIcon,
  BackwardIcon,
  MusicalNoteIcon,
} from "@heroicons/react/24/solid";
import JarIcon from "../AudioPlayer/HoneyPod/JarIcon";
import Cuckoo from "../Cuckoo/Cuckoo";
import "../AudioPlayer/HoneyPod/HoneyPod.css";

// Loaded the first time the jar is opened
const HoneyPod = lazy(() => import("../AudioPlayer/HoneyPod/HoneyPod"));

const Layout = () => {
  const { isPlaying, playPauseMusic, nextTrack, previousTrack, trackName, outside } = useAudioPlayer();
  const [isJarOpen, setIsJarOpen] = useState(false);
  const [wasJarOpened, setWasJarOpened] = useState(false);
  const isOnBandcamp = outside?.source === "bandcamp";
  const openJar = useCallback(() => setIsJarOpen(true), []);
  const closeJar = useCallback(() => setIsJarOpen(false), []);

  return (
    <div>
      <Outlet />
      <Cuckoo />
      <div
        className="fixed top-0 right-0 z-50 flex flex-col items-start space-y-2 p-4"
        style={{
          fontFamily: "'Pirata One', cursive",
        }}
      >
        <div className="flex items-center space-x-2">
          <img
            src={image29}
            alt="Tiny Gif"
            className="w-6 sm:w-8 h-6 sm:h-8 object-cover"
          />
          {/* The three are always there, so none moves when the music starts */}
          <button
            type="button"
            onClick={previousTrack}
            aria-label="Previous song"
            className="p-2 bg-yellow-800 text-white rounded-full hover:bg-yellow-700 transition"
          >
            <BackwardIcon className="w-8 h-8" />
          </button>
          <button
            type="button"
            onClick={playPauseMusic}
            aria-label={isOnBandcamp ? "Show the Bandcamp player" : isPlaying ? "Pause" : "Play"}
            className="p-2 bg-yellow-800 text-white rounded-full hover:bg-yellow-700 transition"
          >
            {isOnBandcamp ? (
              <MusicalNoteIcon className="w-8 h-8" />
            ) : isPlaying ? (
              <PauseIcon className="w-8 h-8" />
            ) : (
              <PlayIcon className="w-8 h-8" />
            )}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next song"
            className="p-2 bg-yellow-800 text-white rounded-full hover:bg-yellow-700 transition"
          >
            <ForwardIcon className="w-8 h-8" />
          </button>
          <button
            type="button"
            className="honeypod-toggle"
            aria-label="Honey jar music player"
            aria-expanded={isJarOpen}
            onClick={() => {
              setWasJarOpened(true);
              setIsJarOpen((previous) => !previous);
            }}
          >
            <JarIcon />
          </button>
        </div>
        {(isPlaying || isOnBandcamp) && (
          <p
            className="absolute top-full right-4 -mt-3 max-w-[17rem] truncate text-white pointer-events-none"
            style={{
              fontFamily: "'Luxurious Roman', serif",
              textShadow: "0 1px 4px #000, 0 0 10px #000",
            }}
          >
            <span className="font-semibold">{isOnBandcamp ? "On Bandcamp:" : "Now Playing:"}</span> {trackName}
          </p>
        )}
      </div>
      {wasJarOpened && (
        <Suspense fallback={null}>
          <HoneyPod isOpen={isJarOpen} onOpen={openJar} onClose={closeJar} />
        </Suspense>
      )}
    </div>
  );
};

export default Layout;
