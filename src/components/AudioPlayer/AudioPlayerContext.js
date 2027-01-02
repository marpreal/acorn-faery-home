import React, { createContext, useState, useRef, useContext, useEffect, useCallback } from 'react';
import { tracks } from "./Tracks/tracks";

const AudioPlayerContext = createContext();

export const useAudioPlayer = () => useContext(AudioPlayerContext);

export const randomOther = (length, current) => {
  if (length < 2) return 0;
  const index = Math.floor(Math.random() * (length - 1));
  return index >= current ? index + 1 : index;
};

const VOLUME_KEY = 'acorn-volume';

const storedVolume = () => {
  try {
    const stored = parseFloat(localStorage.getItem(VOLUME_KEY));
    return stored >= 0 && stored <= 1 ? stored : 1;
  } catch {
    return 1;
  }
};

export const AudioPlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);
  const [volume, setVolumeState] = useState(storedVolume);
  // A song from the private collection: { src, name, move, fail, startAt }. The jar
  // knows which one goes next, so it brings its own move().
  const [guest, setGuest] = useState(null);
  // A song that this player cannot play itself, because it is on Bandcamp's
  // or waits for something: { name, source, act, move }. While there is one,
  // the buttons are for it and never start another song on their own.
  const [outside, setOutside] = useState(null);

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
  }, [trackIndex, isPlaying, guest]);

  useEffect(() => {
    // Ears hear the quiet half of a straight line as almost the same
    audioRef.current.volume = volume ** 2;
    try {
      localStorage.setItem(VOLUME_KEY, volume);
    } catch {
      // Without storage it starts at full volume next time
    }
  }, [volume]);

  // Takes the new volume, from 0 to 1, or a function of the current one
  const setVolume = useCallback(
    (next) =>
      setVolumeState((current) => {
        const wanted = typeof next === 'function' ? next(current) : next;
        // Fine enough for the small steps of a slow turn of the wheel
        return Math.round(Math.min(1, Math.max(0, wanted)) * 1e4) / 1e4;
      }),
    []
  );

  const playPauseMusic = () =>
    outside ? outside.act() : setIsPlaying((previous) => !previous);
  const pauseMusic = () => setIsPlaying(false);
  const toggleShuffle = () => setIsShuffled((previous) => !previous);

  const playGuest = (song) => {
    setGuest(song);
    setIsPlaying(true);
  };

  const playTrack = (index) => {
    setGuest(null);
    setTrackIndex(index);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    if (outside || guest) {
      (outside || guest).move(1);
      return;
    }
    setTrackIndex((prevIndex) =>
      isShuffled ? randomOther(tracks.length, prevIndex) : (prevIndex + 1) % tracks.length
    );
  };

  const previousTrack = () => {
    if (outside || guest) {
      (outside || guest).move(-1);
      return;
    }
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
        playGuest,
        leaveGuest: () => setGuest(null),
        guest,
        outside,
        setOutside,
        trackName: outside ? outside.name : guest ? guest.name : tracks[trackIndex].name,
        nextTrack,
        previousTrack,
        trackIndex,
        isShuffled,
        toggleShuffle,
        volume,
        setVolume,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        src={guest ? guest.src : tracks[trackIndex].src}
        preload="none"
        loop={!guest && !isShuffled}
        onEnded={nextTrack}
        onLoadedMetadata={() => {
          if (guest?.startAt) audioRef.current.currentTime = guest.startAt;
        }}
        onError={() => guest?.fail(audioRef.current.currentTime)}
      />
    </AudioPlayerContext.Provider>
  );
};
