import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import { API_URL } from "../../../../api";
import acorn from "../../../../assets/images/image18.png";
import squirrel from "../../../../assets/images/image01.png";
import midsummerEve from "../../../../assets/images/midsummer-eve.jpg";
import { usePassword } from "../../../Password/PasswordContext";
import { fromKey, longDate, monthDays, partLabel, toKey } from "./diaryUtils";
import { monthPicture } from "./monthPictures";
import Fairy from "../../../Fairy/Fairy";
import StoryText from "./StoryText";
import "../wood.css";
import "../Recipes/Recipes.css";
import "../Recipes/components/Details/RecipeBook.css";
import "./Diary.css";
import LittleHouse from "../LittleHouse";

const DIARY_URL = `${API_URL}/diary`;
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

// Unsaved text, by day and by the part being corrected. Only in memory, but it
// survives locking the diary and visiting other sections.
const drafts = {};
const corrections = {};

const Calendar = ({ month, selected, marked, onMove, onSelect }) => {
  const today = toKey(new Date());

  return (
    <div className="diary-calendar">
      <header>
        <button type="button" className="wood-signpost wood-signpost--left" onClick={() => onMove(-1)} aria-label="Previous month">
          Back
        </button>
        <h2 aria-live="polite">
          {month.toLocaleDateString("en-GB", { month: "long" })} <span>{month.getFullYear()}</span>
        </h2>
        <button type="button" className="wood-signpost wood-signpost--right" onClick={() => onMove(1)} aria-label="Next month">
          Next
        </button>
      </header>
      <div className="diary-calendar__days">
        {WEEKDAYS.map((day) => (
          <span key={day} aria-hidden="true">
            {day}
          </span>
        ))}
        {monthDays(month.getFullYear(), month.getMonth()).map((key, index) =>
          key ? (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={key === selected}
              aria-current={key === today ? "date" : undefined}
              aria-label={`${longDate(key)}${marked.has(key) ? ", written" : ""}`}
            >
              {Number(key.slice(-2))}
              {marked.has(key) && <img src={acorn} alt="" />}
            </button>
          ) : (
            <span key={`blank-${index}`} />
          )
        )}
      </div>
    </div>
  );
};

const Part = ({ label, part, onSave, onDelete }) => {
  const [text, setTextState] = useState(corrections[part._id] ?? null); // null: not being edited
  const [isConfirming, setIsConfirming] = useState(false);

  const setText = (value) => {
    if (value === null) delete corrections[part._id];
    else corrections[part._id] = value;
    setTextState(value);
  };

  return (
    <section className="diary-part">
      <h3>{label}</h3>
      {text === null ? (
        <StoryText text={part.text} />
      ) : (
        <textarea value={text} onChange={({ target }) => setText(target.value)} rows="6" aria-label="Edit text" autoFocus />
      )}
      <footer>
        {text !== null ? (
          <>
            <button type="button" disabled={!text.trim()} onClick={async () => (await onSave(text)) && setText(null)}>
              Save changes
            </button>
            <button type="button" onClick={() => setText(null)}>
              Cancel
            </button>
          </>
        ) : isConfirming ? (
          <>
            <span>Tear this out?</span>
            <button type="button" onClick={onDelete}>
              Yes
            </button>
            <button type="button" onClick={() => setIsConfirming(false)}>
              No
            </button>
          </>
        ) : (
          <>
            {part.editedAt && <span>Edited</span>}
            <button type="button" onClick={() => setText(part.text)}>
              Edit
            </button>
            <button type="button" onClick={() => setIsConfirming(true)}>
              Delete
            </button>
          </>
        )}
      </footer>
    </section>
  );
};

const OpenDiary = ({ onLock }) => {
  const [entries, setEntries] = useState({});
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(() => toKey(new Date()));
  // First day of the month on show, which also decides the painting
  const [month, setMonth] = useState(() => {
    const date = fromKey(selected);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [draft, setDraft] = useState(drafts[selected] || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    axios
      .get(DIARY_URL, { retried: true })
      .then(({ data }) => {
        if (ignore) return;
        setEntries(Object.fromEntries(data.map((entry) => [entry.date, entry])));
        setStatus("ready");
      })
      .catch((failure) => {
        if (ignore) return;
        if (failure.response?.status === 401) onLock();
        else setStatus("error");
      });
    return () => {
      ignore = true;
    };
  }, [onLock]);

  useEffect(() => {
    const warn = (event) => {
      const unsaved = [...Object.values(drafts), ...Object.values(corrections)];
      if (unsaved.some((text) => text.trim())) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const parts = entries[selected]?.parts || [];
  const [weekday, day] = longDate(selected).split(/,? (.*)/);
  const marked = useMemo(
    () => new Set(Object.values(entries).filter(({ parts }) => parts.length).map(({ date }) => date)),
    [entries]
  );

  const picture = monthPicture(month.getMonth());
  const moveMonth = (months) =>
    setMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + months, 1));

  const changeDraft = (text) => {
    drafts[selected] = text;
    setDraft(text);
  };

  const selectDay = (key) => {
    setSelected(key);
    setDraft(drafts[key] || "");
    setError("");
  };

  // Returns whether it worked, so the text is only cleared once it is saved
  const send = async (method, path, data) => {
    setError("");
    setIsSaving(true);
    try {
      const { data: entry } = await axios({
        method,
        url: `${DIARY_URL}/${path}`,
        data,
        // Close the diary instead of asking and repeating: the text is kept
        retried: true,
      });
      setEntries((previous) => ({ ...previous, [entry.date]: entry }));
      return true;
    } catch (failure) {
      if (failure.response?.status === 401) onLock();
      setError("That could not be saved. Your text is still here, try again.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const addPart = async (event) => {
    event.preventDefault();
    if (await send("post", `${selected}/parts`, { text: draft })) {
      delete drafts[selected];
      setDraft("");
    }
  };

  return (
    <main className="pantry pantry--reading diary">
      <article className="book">
        <div className="page page--left">
          <h1>My Diary</h1>
          <img
            key={picture.src}
            className="diary__picture"
            src={picture.src}
            alt={picture.title}
            title={picture.title}
            style={{ objectPosition: picture.position }}
          />
          <Calendar
            month={month}
            selected={selected}
            marked={marked}
            onMove={moveMonth}
            onSelect={selectDay}
          />
          <p className="diary__hint">
            {status === "loading" && "It can take a minute"}
            {status === "error" && "The diary would not open. Reload the page to try again."}
            {status === "ready" &&
              (marked.size === 0
                ? "No pages written yet"
                : `${marked.size} ${marked.size === 1 ? "day" : "days"} written`)}
          </p>
        </div>

        <div className="page page--right">
          <h2 className="diary__date">
            <span className="diary__letter">
              {weekday[0]}
              <img src={squirrel} alt="" />
            </span>
            <span className="diary__weekday">{weekday.slice(1)}</span>
            <span className="diary__day">{day}</span>
          </h2>
          <div className="diary__entry">
            {status === "loading" ? (
              <Fairy>A fairy is fetching your pages...</Fairy>
            ) : (
              <>
                {parts.map((part, index) => (
                  <Part
                    key={part._id}
                    part={part}
                    label={partLabel(selected, part, parts[index - 1])}
                    onSave={(text) => send("put", `${selected}/parts/${part._id}`, { text })}
                    onDelete={() => send("delete", `${selected}/parts/${part._id}`)}
                  />
                ))}
                <form onSubmit={addPart}>
                  <textarea
                    value={draft}
                    onChange={({ target }) => changeDraft(target.value)}
                    rows={parts.length ? 4 : 9}
                    maxLength={20000}
                    placeholder={parts.length ? "Keep writing..." : "Dear diary..."}
                    aria-label="New text"
                  />
                  {error && <p role="alert">{error}</p>}
                  <button type="submit" className="wood-plaque" disabled={isSaving || status !== "ready" || !draft.trim()}>
                    {isSaving ? "Saving..." : parts.length ? "Add to this day" : "Save this day"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </article>

      <nav className="pantry__actions">
        <LittleHouse house="acorn" />
        <button type="button" className="wood-plaque" onClick={onLock}>
          Lock the diary
        </button>
      </nav>
    </main>
  );
};

const Diary = () => {
  const { isAuthenticated, showPasswordPrompt, lock } = usePassword();

  // Nothing of the diary is kept on the page while it is locked
  if (isAuthenticated) return <OpenDiary onLock={lock} />;

  return (
    <main className="pantry pantry--centered">
      <button type="button" className="diary-cover" onClick={() => showPasswordPrompt(() => {})}>
        <span className="diary-cover__title">
          <b>M</b>y <b>D</b>iary
        </span>
        <img src={midsummerEve} alt="" />
        <span className="diary-cover__clasp">
          <LockClosedIcon />
        </span>
        <span className="diary-cover__note">Private. Tap to unlock</span>
      </button>
      <LittleHouse house="acorn" />
    </main>
  );
};

export default Diary;
