import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowsRightLeftIcon,
  BackwardIcon,
  ForwardIcon,
  HomeIcon,
  MusicalNoteIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  Squares2X2Icon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import { randomOther, useAudioPlayer } from "../AudioPlayerContext";
import { tracks as houseTracks } from "../Tracks/tracks";
import honey from "../../../assets/images/honey.jpg";
import HoneyScene from "./HoneyScene";
import albums from "./bandcamp.json";
import "./HoneyPod.css";

const songs = albums.flatMap((album) => album.tracks.map((track) => ({ ...track, album })));

const artUrl = (album, size = 2) => `https://f4.bcbits.com/img/a${album.art}_${size}.jpg`;

const playerUrl = (song) =>
  `https://bandcamp.com/EmbeddedPlayer/album=${song.album.id}/size=large/bgcol=333333/linkcol=f3b02c/tracklist=false/artwork=small/track=${song.id}/`;

const normalize = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const clock = (seconds) =>
  Number.isFinite(seconds)
    ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
    : "0:00";

const SongRow = ({ number, art, title, detail, isCurrent, onClick }) => (
  <li>
    <button type="button" onClick={onClick} aria-current={isCurrent || undefined}>
      {art ? <img src={art} alt="" loading="lazy" /> : <span className="honeypod__number">{number}</span>}
      <span className="honeypod__names">
        <span>{title}</span>
        {detail && <small>{detail}</small>}
      </span>
      <PlayIcon className="honeypod__hint" />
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
  const { isPlaying, pauseMusic, isShuffled, toggleShuffle, audioRef } = player;
  const [view, setView] = useState({ name: "home" });
  const [search, setSearch] = useState("");
  // Bandcamp song loaded in the official player, or null for the house songs
  const [song, setSong] = useState(null);
  const mainRef = useRef(null);

  // Only one of the two players should sound at a time
  useEffect(() => {
    if (isPlaying) setSong(null);
  }, [isPlaying]);

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [view, search]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const show = (name, album) => {
    setSearch("");
    setView({ name, album });
  };

  const playSong = (next) => {
    pauseMusic();
    setSong(next);
  };
  const playHouse = (index) => {
    setSong(null);
    player.playTrack(index);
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
  const found = useMemo(() => {
    const matches = (...texts) => normalize(texts.join(" ")).includes(query);
    return {
      albums: albums.filter(({ title, artist }) => matches(title, artist)),
      songs: songs.filter(({ title, album }) => matches(title, album.artist)),
    };
  }, [query]);

  const isCurrent = (track, album) => song?.id === track.id && song.album.id === album.id;

  const albumGrid = (list) => (
    <ul className="honeypod__albums">
      {list.map((album) => (
        <li key={album.id}>
          <button type="button" onClick={() => show("album", album)}>
            <img src={artUrl(album)} alt="" loading="lazy" />
            <span>{album.title}</span>
            <small>{album.artist}</small>
          </button>
        </li>
      ))}
    </ul>
  );

  const songList = (list) => (
    <ul className="honeypod__songs">
      {list.map((track) => (
        <SongRow
          key={`${track.album.id}-${track.id}`}
          art={artUrl(track.album, 3)}
          title={track.title}
          detail={track.album.artist}
          isCurrent={isCurrent(track, track.album)}
          onClick={() => playSong(track)}
        />
      ))}
    </ul>
  );

  const houseList = (
    <ul className="honeypod__songs">
      {houseTracks.map((track, index) => (
        <SongRow
          key={track.name}
          number={index + 1}
          title={track.name}
          isCurrent={!song && index === player.trackIndex}
          onClick={() => playHouse(index)}
        />
      ))}
    </ul>
  );

  const sections = [
    { name: "home", label: "Home", Icon: HomeIcon },
    { name: "albums", label: "Albums", Icon: Squares2X2Icon },
    { name: "songs", label: "Songs", Icon: MusicalNoteIcon },
  ];

  const renderView = () => {
    if (query) {
      return (
        <>
          <h3>Albums</h3>
          {found.albums.length ? albumGrid(found.albums) : <p>No albums found</p>}
          <h3>Songs</h3>
          {found.songs.length ? songList(found.songs) : <p>No songs found</p>}
        </>
      );
    }
    if (view.name === "album") {
      const { album } = view;
      return (
        <>
          <header className="honeypod__album">
            <img src={artUrl(album)} alt="" />
            <div>
              <h3>{album.title}</h3>
              <p>{album.artist}</p>
              <a href={album.url} target="_blank" rel="noreferrer">
                See it on Bandcamp
              </a>
            </div>
          </header>
          <ul className="honeypod__songs">
            {album.tracks.map((track, index) => (
              <SongRow
                key={track.id}
                number={index + 1}
                title={track.title}
                isCurrent={isCurrent(track, album)}
                onClick={() => playSong({ ...track, album })}
              />
            ))}
          </ul>
        </>
      );
    }
    if (view.name === "albums") {
      return (
        <>
          <h3>{albums.length} albums</h3>
          {albumGrid(albums)}
        </>
      );
    }
    if (view.name === "songs") {
      return (
        <>
          <h3>{songs.length} songs</h3>
          {songList(songs)}
        </>
      );
    }
    return (
      <>
        <h3>House songs</h3>
        {houseList}
        <h3>From the Bandcamp hive</h3>
        {albumGrid(albums.slice(0, 12))}
      </>
    );
  };

  return (
    <section
      className={`honeypod ${isOpen ? "" : "honeypod--closed"}`}
      aria-label="Honey music player"
    >
      <aside className="honeypod__side">
        <h2>Honeypod</h2>
        <nav aria-label="Music">
          {sections.map(({ name, label, Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => show(name)}
              aria-current={(!query && view.name === name) || undefined}
            >
              <Icon /> {label}
            </button>
          ))}
          <button type="button" onClick={surprise}>
            <SparklesIcon /> Surprise me
          </button>
        </nav>
      </aside>

      <div className="honeypod__body">
        <div className="honeypod__top">
          {view.name === "album" && !query && (
            <button type="button" onClick={() => show("albums")} aria-label="Back to albums">
              <ArrowLeftIcon />
            </button>
          )}
          <input
            type="search"
            value={search}
            onChange={({ target }) => setSearch(target.value)}
            placeholder="Search albums and songs"
            aria-label="Search albums and songs"
          />
          <button type="button" onClick={onClose} aria-label="Close the player">
            <XMarkIcon />
          </button>
        </div>
        <div className="honeypod__main" ref={mainRef}>
          {renderView()}
        </div>
      </div>

      <footer className="honeypod__bar">
        {song ? (
          <div className="honeypod__bandcamp">
            <p>
              <strong>Press this play button</strong>
              <span>Bandcamp only starts from its own</span>
            </p>
            <iframe
              key={`${song.album.id}-${song.id}`}
              src={playerUrl(song)}
              title={`${song.title} by ${song.album.artist}, on Bandcamp`}
              allow="autoplay"
            />
          </div>
        ) : (
          <div className="honeypod__current">
            <img src={honey} alt="" />
            <span className="honeypod__names">
              <span>{houseTracks[player.trackIndex].name}</span>
              <small>House song</small>
            </span>
          </div>
        )}
        <div className="honeypod__controls">
          <div>
            <button type="button" onClick={toggleShuffle} aria-pressed={isShuffled} aria-label="Shuffle">
              <ArrowsRightLeftIcon />
            </button>
            <button type="button" onClick={() => move(-1)} aria-label="Previous song">
              <BackwardIcon />
            </button>
            {!song && (
              <button
                type="button"
                className="honeypod__play"
                onClick={player.playPauseMusic}
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>
            )}
            <button type="button" onClick={() => move(1)} aria-label="Next song">
              <ForwardIcon />
            </button>
          </div>
          {!song && <Progress audioRef={audioRef} />}
        </div>
      </footer>

      <HoneyScene />
    </section>
  );
};

export default HoneyPod;
