import React, { Suspense, lazy, useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAudioPlayer } from "../AudioPlayer/AudioPlayerContext";
import image29 from "../../assets/images/image29.gif";
import note from "../../assets/images/player-buttons/note.webp";
import pause from "../../assets/images/player-buttons/pause.webp";
import play from "../../assets/images/player-buttons/play.webp";
import skip from "../../assets/images/player-buttons/skip.webp";
import JarIcon from "../AudioPlayer/HoneyPod/JarIcon";
import Cuckoo from "../Cuckoo/Cuckoo";
import "../AudioPlayer/HoneyPod/HoneyPod.css";
import "./Layout.css";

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
            className="music-button"
          >
            <img src={skip} alt="" />
          </button>
          <button
            type="button"
            onClick={playPauseMusic}
            aria-label={isOnBandcamp ? "Show the Bandcamp player" : isPlaying ? "Pause" : "Play"}
            className="music-button music-button--play"
          >
            <img src={isOnBandcamp ? note : isPlaying ? pause : play} alt="" />
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next song"
            className="music-button music-button--next"
          >
            <img src={skip} alt="" />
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
          // Focusable, so that on a phone a tap shows the whole title too
          <p className="now-playing" tabIndex={0}>
            <small>{isOnBandcamp ? "On Bandcamp" : "Now playing"}</small>
            <span>{trackName}</span>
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
