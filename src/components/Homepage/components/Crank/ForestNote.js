import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import paper from "../../../../assets/images/crank/note.webp";
import BookCover from "../Books/components/BookCover";
import RecipeDrawing from "../Recipes/RecipeDrawing";
import "./ForestNote.css";

const Message = ({ fortune: { kind, recipe, book, text } }) => {
  if (kind === "recipe") {
    return (
      <>
        <small>The forest feels like cooking</small>
        <Link to={`/recipes/${recipe._id}`}>
          <RecipeDrawing recipe={recipe} className="forest-note__picture" />
          <strong>{recipe.title}</strong>
          <em>Open the recipe</em>
        </Link>
      </>
    );
  }
  if (kind === "book") {
    return (
      <>
        <small>Remember this one?</small>
        <Link to="/books">
          <BookCover title={book.title} />
          <strong>{book.title}</strong>
          <em>
            Read in {book.month} {book.year}
          </em>
        </Link>
      </>
    );
  }
  return (
    <>
      <small>The forest whispers</small>
      <p>{text}</p>
    </>
  );
};

// The mouse comes up with a note: a recipe, a book or a saying
const ForestNote = ({ fortune, onClose }) => {
  const closeRef = useRef(null);

  useEffect(() => {
    const before = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      before?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <div className="forest-note" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="forest-note__paper" role="dialog" aria-label="A note from the forest">
        <img src={paper} alt="" className="forest-note__background" />
        <div className="forest-note__message">
          <Message fortune={fortune} />
        </div>
        <button ref={closeRef} type="button" className="forest-note__close" onClick={onClose}>
          Thank you, mouse!
        </button>
      </div>
    </div>,
    document.body
  );
};

export default ForestNote;
