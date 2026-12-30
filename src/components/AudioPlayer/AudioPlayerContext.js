import React, { createContext, useState, useRef, useContext, useEffect } from 'react';
import { tracks } from "./Tracks/tracks";

const AudioPlayerContext = createContext();

export const useAudioPlayer = () => useContext(AudioPlayerContext);

export const randomOther = (length, current) => {
  if (length < 2) return 0;
  const index = Math.floor(Math.random() * (length - 1));
  return index >= current ? index + 1 : index;
};

export const AudioPlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (isPlaying) {
      // Changing songs interrupts the previous play(), which is fine
      audio.play()?.catch((error) => {
        if (error.name !== 'AbortError') setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [trackIndex, isPlaying]);

  const playPauseMusic = () => setIsPlaying((previous) => !previous);
  const pauseMusic = () => setIsPlaying(false);
  const toggleShuffle = () => setIsShuffled((previous) => !previous);

  const playTrack = (index) => {
    setTrackIndex(index);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    setTrackIndex((prevIndex) =>
      isShuffled ? randomOther(tracks.length, prevIndex) : (prevIndex + 1) % tracks.length
    );
  };

  const previousTrack = () => {
    setTrackIndex(
      (prevIndex) => (prevIndex - 1 + tracks.length) % tracks.length
    );
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        audioRef,
        isPlaying,
        playPauseMusic,
        pauseMusic,
        playTrack,
        nextTrack,
        previousTrack,
        trackIndex,
        isShuffled,
        toggleShuffle,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        src={tracks[trackIndex].src}
        preload="none"
        loop={!isShuffled}
        onEnded={nextTrack}
      />
    </AudioPlayerContext.Provider>
  );
};
