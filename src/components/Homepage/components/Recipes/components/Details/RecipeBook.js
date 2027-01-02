import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import squirrels from "../../../../../../assets/images/squirrel-plate.webp";
import { getCategory, imageUrl, parseIngredients, parseSteps } from "../../recipeUtils";
import RecipeDrawing, { findDrawing } from "../../RecipeDrawing";
import { splitAmount, stainsFor, tapesFor } from "./bookDetails";
import "../../../wood.css";
import "./RecipeBook.css";

const NARROW = "(max-width: 760px)";
const COLUMN_GAP = 48; // keep in sync with .page__flow

const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
};

// Cut out of a magazine and stuck on the page with pretty tape
const Clipping = ({ title, place, children }) => (
  <figure className={`clipping clipping--${place}`} style={{ "--tilt": `${tapesFor(title).tilt}deg` }}>
    <div className="clipping__paper">{children}</div>
    {tapesFor(title).tapes.map(({ name, corner }) => (
      <i key={corner} className={`clipping__tape clipping__tape--${corner} clipping__tape--${name}`} />
    ))}
  </figure>
);

const Ingredient = ({ children }) => {
  const [amount, rest] = splitAmount(children);
  return (
    <span>
      {amount && <b>{amount}</b>}
      {rest}
    </span>
  );
};

// What was spilled while cooking, under the text
const Stains = ({ recipe, index }) => (
  <div className="page__stains" aria-hidden="true">
    {stainsFor(recipe, index).map(({ shape, color, strength, size, x, y, turn }) => (
      <i
        key={shape}
        className={`stain stain--${shape}`}
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: `${size}rem`,
          background: color,
          opacity: strength,
          transform: `translate(-50%, -50%) rotate(${turn}deg)`,
        }}
      />
    ))}
  </div>
);

// The whole recipe as one text. CSS columns split it into pages that fit the
// screen, and each <Page> is a window that shows one of those columns.
const RecipeText = React.forwardRef(
  ({ recipe, checked, onToggle, startSteps, index }, ref) => {
    const [photoFailed, setPhotoFailed] = useState(false);
    const category = getCategory(recipe.category);
    let stepNumber = 1;

    return (
      <div className="page__flow" ref={ref} style={{ "--page": index }}>
        <header className="page__title">
          <p>
            <span aria-hidden="true">{category.icon}</span> {category.label}
          </p>
          <h1>{recipe.title}</h1>
        </header>

        <section data-ingredients>
          {findDrawing(recipe.title) && (
            <Clipping title={recipe.title} place="corner">
              <RecipeDrawing recipe={recipe} className="clipping__picture" />
            </Clipping>
          )}
          <h2>Ingredients</h2>
          {parseIngredients(recipe.ingredients).map((section, sectionIndex) => (
            <React.Fragment key={sectionIndex}>
              {section.heading && <h3>{section.heading}</h3>}
              <ul className="page__ingredients">
                {section.items.map((item, itemIndex) => {
                  const key = `${sectionIndex}-${itemIndex}`;
                  return (
                    <li key={key}>
                      <label>
                        <input
                          type="checkbox"
                          checked={Boolean(checked[key])}
                          onChange={() => onToggle(key)}
                        />
                        <Ingredient>{item}</Ingredient>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </React.Fragment>
          ))}
          {recipe.image && !photoFailed && (
            <Clipping title={`${recipe.title} photo`} place="below">
              <img
                src={imageUrl(recipe.image)}
                alt={recipe.title}
                className="page__photo"
                onError={() => setPhotoFailed(true)}
              />
            </Clipping>
          )}
        </section>

        <section className={startSteps ? "page__steps-start" : undefined}>
          <h2 className="page__steps-title">Instructions</h2>
          {parseSteps(recipe.instructions).map((section, sectionIndex) => {
            const start = stepNumber;
            stepNumber += section.items.length;
            return (
              <React.Fragment key={sectionIndex}>
                {section.heading && <h3>{section.heading}</h3>}
                <ol
                  className="page__steps"
                  start={start}
                  style={{ counterReset: `step ${start - 1}` }}
                >
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex}>{item}</li>
                  ))}
                </ol>
              </React.Fragment>
            );
          })}
        </section>
      </div>
    );
  }
);

const Page = ({ index, layout, side, onLayout, text }) => {
  const flowRef = useRef(null);
  const isText = index < layout.count;

  useLayoutEffect(() => {
    const flow = flowRef.current;

    const update = () => {
      const step = flow.clientWidth + COLUMN_GAP;

      // Lines on other pages must not be reachable with the keyboard
      flow.querySelectorAll("li, h1, h2, h3").forEach((element) => {
        const isWhole = element.getClientRects().length === 1;
        const isHere = Math.floor(element.offsetLeft / step) === index;
        element.style.visibility = isWhole && !isHere ? "hidden" : "";
      });

      onLayout?.({
        count: Math.max(1, Math.round((flow.scrollWidth + COLUMN_GAP) / step)),
        // Start the steps on a fresh page unless the ingredients spill over
        startSteps:
          flow.querySelector("[data-ingredients]").getClientRects().length === 1,
      });
    };

    update();
    // The text moves between pages when the screen, fonts or photo change
    const observer = new ResizeObserver(update);
    observer.observe(flow);
    flow.addEventListener("load", update, true);
    document.fonts?.addEventListener("loadingdone", update);
    return () => {
      observer.disconnect();
      flow.removeEventListener("load", update, true);
      document.fonts?.removeEventListener("loadingdone", update);
    };
  }, [index, layout, onLayout, text.recipe]);

  return (
    <div className={`page page--${side}`} data-category={text.recipe.category}>
      <Stains recipe={text.recipe} index={index} />
      <div className="page__window">
        <RecipeText ref={flowRef} {...text} startSteps={layout.startSteps} index={index} />
        {!isText && <img src={squirrels} alt="" className="page__drawing" />}
      </div>
      <p className="page__number">{isText ? index + 1 : ""}</p>
    </div>
  );
};

const RecipeBook = ({ recipe, children }) => {
  const isNarrow = useMediaQuery(NARROW);
  const perView = isNarrow ? 1 : 2;
  const [layout, setLayout] = useState({ count: 1, startSteps: true });
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState(null);
  const [checked, setChecked] = useState({});
  const touchStart = useRef(null);

  const handleLayout = useCallback(
    (next) =>
      setLayout((previous) =>
        Object.keys(next).every((key) => next[key] === previous[key]) ? previous : next
      ),
    []
  );

  const lastPage = Math.floor((layout.count - 1) / perView) * perView;
  const hasPrevious = page > 0;
  const hasNext = page < lastPage;

  // After a resize the same page number may not exist any more
  useEffect(() => {
    setTarget(null);
    setPage((current) => Math.min(Math.floor(current / perView) * perView, lastPage));
  }, [perView, lastPage]);

  const turn = useCallback(
    (direction) => {
      if (target !== null || (direction > 0 ? !hasNext : !hasPrevious)) return;
      const next = page + direction * perView;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPage(next);
      else setTarget(next);
    },
    [target, hasNext, hasPrevious, page, perView]
  );

  useEffect(() => {
    const handleKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight") turn(1);
      if (event.key === "ArrowLeft") turn(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [turn]);

  const handleTouchEnd = ({ changedTouches }) => {
    if (!touchStart.current) return;
    const dx = changedTouches[0].clientX - touchStart.current.clientX;
    const dy = changedTouches[0].clientY - touchStart.current.clientY;
    touchStart.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  };

  const text = {
    recipe,
    checked,
    onToggle: (key) => setChecked((previous) => ({ ...previous, [key]: !previous[key] })),
  };
  const isTurning = target !== null;
  const low = isTurning ? Math.min(page, target) : page;
  const high = isTurning ? Math.max(page, target) : page;
  const shared = { layout, text };

  return (
    <>
      <article
        className="book"
        onTouchStart={({ touches }) => {
          touchStart.current = touches.length === 1 ? touches[0] : null;
        }}
        onTouchEnd={handleTouchEnd}
      >
        {/* While a leaf turns, the pages under it already show what comes next */}
        <Page {...shared} index={isNarrow ? high : low} side={isNarrow ? "single" : "left"} onLayout={handleLayout} />
        {!isNarrow && <Page {...shared} index={high + 1} side="right" />}

        {isTurning && (
          <div
            className={`leaf ${target > page ? "leaf--next" : "leaf--previous"}`}
            aria-hidden="true"
            inert=""
            onAnimationEnd={(event) => {
              if (event.target !== event.currentTarget) return;
              setPage(target);
              setTarget(null);
            }}
          >
            <div className="leaf__side">
              <Page {...shared} index={isNarrow ? low : low + 1} side={isNarrow ? "single" : "right"} />
            </div>
            <div className="leaf__side leaf__side--back">
              {isNarrow ? (
                <div className="page page--left" />
              ) : (
                <Page {...shared} index={high} side="left" />
              )}
            </div>
          </div>
        )}
      </article>

      <nav className="book-nav" aria-label="Recipe pages">
        {hasPrevious && (
          <button
            type="button"
            className="wood-signpost wood-signpost--left"
            onClick={() => turn(-1)}
            aria-label="Previous page"
          >
            Back
          </button>
        )}
        {children}
        {hasNext && (
          <button
            type="button"
            className="wood-signpost wood-signpost--right"
            onClick={() => turn(1)}
            aria-label="Next page"
          >
            Next
          </button>
        )}
      </nav>
    </>
  );
};

export default RecipeBook;
