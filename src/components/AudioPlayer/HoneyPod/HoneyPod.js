import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowsRightLeftIcon,
  BackwardIcon,
  ForwardIcon,
  MusicalNoteIcon,
  PauseIcon,
  PlayIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { randomOther, useAudioPlayer } from "../AudioPlayerContext";
import { tracks as houseTracks } from "../Tracks/tracks";
import { Bees, HoneyJar, JarIcon } from "./HoneyJar";
import albums from "./bandcamp.json";
import "./HoneyPod.css";

const songs = albums.flatMap((album) => album.tracks.map((track) => ({ ...track, album })));

const artUrl = (album) => `https://f4.bcbits.com/img/a${album.art}_3.jpg`;

const playerUrl = (song) =>
  `https://bandcamp.com/EmbeddedPlayer/album=${song.album.id}/size=large/bgcol=333333/linkcol=f3b02c/tracklist=false/artwork=none/track=${song.id}/`;

const normalize = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const clock = (seconds) =>
  Number.isFinite(seconds)
    ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
    : "0:00";

const Row = ({ art, title, detail, isCurrent, onClick }) => (
  <li>
    <button type="button" onClick={onClick} aria-current={isCurrent || undefined}>
      {art && <img src={art} alt="" loading="lazy" />}
      <span className="honeypod__names">
        <span>{title}</span>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  </li>
);

const Progress = ({ audioRef }) => {
  const [time, setTime] = useState({ now: 0, total: 0 });

  useEffect(() => {
    const audio = audioRef.current;
    const update = () => setTime({ now: audio.currentTime, total: audio.duration || 0 });
    const events = ["timeupdate", "durationchange", "emptied"];
    update();
    events.forEach((name) => audio.addEventListener(name, update));
    return () => events.forEach((name) => audio.removeEventListener(name, update));
  }, [audioRef]);

  return (
    <div className="honeypod__progress">
      <span>{clock(time.now)}</span>
      <input
        type="range"
        min="0"
        max={time.total || 1}
        step="1"
        value={time.now}
        disabled={!time.total}
        onChange={({ target }) => {
          audioRef.current.currentTime = Number(target.value);
        }}
        aria-label="Position in the song"
        aria-valuetext={`${clock(time.now)} of ${clock(time.total)}`}
        style={{ "--played": `${time.total ? (time.now / time.total) * 100 : 0}%` }}
      />
      <span>{clock(time.total)}</span>
    </div>
  );
};

const HoneyPod = ({ isOpen, onClose }) => {
  const player = useAudioPlayer();
  const { isPlaying, pauseMusic, isShuffled, toggleShuffle } = player;
  // Screens visited, so Menu goes back one at a time like on an iPod
  const [screens, setScreens] = useState([{ name: "menu" }]);
  const [search, setSearch] = useState("");
  // Bandcamp song loaded in the official player, or null for the house songs
  const [song, setSong] = useState(null);
  const listRef = useRef(null);
  const screen = screens[screens.length - 1];

  // Only one of the two players should sound at a time
  useEffect(() => {
    if (isPlaying) setSong(null);
  }, [isPlaying]);

  useEffect(() => {
    listRef.current?.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const open = (name, extra) => {
    setSearch("");
    setScreens((previous) => [...previous, { name, ...extra }]);
  };
  const showPlaying = () => {
    if (screen.name !== "playing") open("playing");
  };
  const goBack = () => {
    setSearch("");
    setScreens((previous) => (previous.length > 1 ? previous.slice(0, -1) : previous));
  };

  const playSong = (next) => {
    pauseMusic();
    setSong(next);
    showPlaying();
  };
  const playHouse = (index) => {
    setSong(null);
    player.playTrack(index);
    showPlaying();
  };

  const move = (direction) => {
    if (!song) {
      if (direction > 0) player.nextTrack();
      else player.previousTrack();
      return;
    }
    const index = songs.findIndex(
      (other) => other.id === song.id && other.album.id === song.album.id
    );
    playSong(
      songs[
        isShuffled
          ? randomOther(songs.length, index)
          : (index + direction + songs.length) % songs.length
      ]
    );
  };

  const surprise = () => {
    if (!isShuffled) toggleShuffle();
    playSong(songs[Math.floor(Math.random() * songs.length)]);
  };

  const query = normalize(search.trim());
  const foundAlbums = useMemo(
    () => albums.filter(({ title, artist }) => normalize(`${title} ${artist}`).includes(query)),
    [query]
  );
  const foundSongs = useMemo(
    () =>
      songs.filter(({ title, album }) => normalize(`${title} ${album.artist}`).includes(query)),
    [query]
  );

  const titles = {
    menu: "Honeypod",
    house: "House songs",
    albums: "Albums",
    songs: "Songs",
    album: screen.album?.title,
    playing: "Now playing",
  };

  const isSong = (track, album) => song?.id === track.id && song.album.id === album.id;

  return (
    <section
      className={`honeypod ${isOpen ? "" : "honeypod--closed"}`}
      aria-label="Honey jar music player"
    >
      <HoneyJar />
      <button type="button" className="honeypod__close" onClick={onClose} aria-label="Close the honey jar">
        <XMarkIcon />
      </button>

        <div className="honeypod__screen">
          <header>
            <h2>{titles[screen.name]}</h2>
            {isShuffled && <ArrowsRightLeftIcon aria-label="Shuffle is on" />}
          </header>

          {(screen.name === "albums" || screen.name === "songs") && (
            <input
              type="search"
              value={search}
              onChange={({ target }) => setSearch(target.value)}
              placeholder="Search"
              aria-label={`Search ${screen.name}`}
            />
          )}

          {/* Kept mounted on every screen so the music does not stop */}
          <div className="honeypod__playing" hidden={screen.name !== "playing"}>
            {song ? (
              <>
                <iframe
                  key={`${song.album.id}-${song.id}`}
                  src={playerUrl(song)}
                  title={`${song.title} by ${song.album.artist}, on Bandcamp`}
                  allow="autoplay"
                />
                <p>
                  <strong>Press this ▶ to listen</strong>
                </p>
                <a href={song.album.url} target="_blank" rel="noreferrer">
                  See the album on Bandcamp
                </a>
              </>
            ) : (
              <>
                <JarIcon />
                <strong>{houseTracks[player.trackIndex].name}</strong>
                <Progress audioRef={player.audioRef} />
              </>
            )}
          </div>

          {screen.name !== "playing" && (
            <ul ref={listRef}>
              {screen.name === "menu" && (
                <>
                  <Row title="House songs" detail={`${houseTracks.length} songs`} onClick={() => open("house")} />
                  <Row title="Albums" detail={`${albums.length} from Bandcamp`} onClick={() => open("albums")} />
                  <Row title="Songs" detail={`${songs.length} from Bandcamp`} onClick={() => open("songs")} />
                  <Row title="Surprise me" detail="A random song" onClick={surprise} />
                  <Row title="Now playing" onClick={() => open("playing")} />
                </>
              )}
              {screen.name === "house" &&
                houseTracks.map((track, index) => (
                  <Row
                    key={track.name}
                    title={track.name}
                    isCurrent={!song && index === player.trackIndex}
                    onClick={() => playHouse(index)}
                  />
                ))}
              {screen.name === "albums" &&
                foundAlbums.map((album) => (
                  <Row
                    key={album.id}
                    art={artUrl(album)}
                    title={album.title}
                    detail={album.artist}
                    isCurrent={song?.album.id === album.id}
                    onClick={() => open("album", { album })}
                  />
                ))}
              {screen.name === "album" &&
                screen.album.tracks.map((track) => (
                  <Row
                    key={track.id}
                    title={track.title}
                    isCurrent={isSong(track, screen.album)}
                    onClick={() => playSong({ ...track, album: screen.album })}
                  />
                ))}
              {screen.name === "songs" &&
                foundSongs.map((track) => (
                  <Row
                    key={`${track.album.id}-${track.id}`}
                    title={track.title}
                    detail={track.album.artist}
                    isCurrent={isSong(track, track.album)}
                    onClick={() => playSong(track)}
                  />
                ))}
              {((screen.name === "albums" && !foundAlbums.length) ||
                (screen.name === "songs" && !foundSongs.length)) && (
                <li className="honeypod__empty">Nothing in the jar</li>
              )}
            </ul>
          )}
        </div>

        <div className="honeypod__wheel">
          <button type="button" className="honeypod__menu" onClick={goBack}>
            Menu
          </button>
          <button type="button" className="honeypod__previous" onClick={() => move(-1)} aria-label="Previous song">
            <BackwardIcon />
          </button>
          <button type="button" className="honeypod__next" onClick={() => move(1)} aria-label="Next song">
            <ForwardIcon />
          </button>
          <button
            type="button"
            className="honeypod__shuffle"
            onClick={toggleShuffle}
            aria-pressed={isShuffled}
            aria-label="Shuffle"
          >
            <ArrowsRightLeftIcon />
          </button>
          <button
            type="button"
            className="honeypod__center"
            // Bandcamp's player can only be started from inside it
            onClick={song ? showPlaying : player.playPauseMusic}
            aria-label={song ? "Show the Bandcamp player" : isPlaying ? "Pause" : "Play"}
          >
            {song ? <MusicalNoteIcon /> : isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>

      <Bees />
    </section>
  );
};

export default HoneyPod;
