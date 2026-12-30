import React, { useEffect, useState } from "react";
import { findCover, localCover } from "../covers";

const COLORS = ["#5b3719", "#4d6130", "#46406f", "#7a2f2a", "#2f5a5c"];

const BookCover = ({ title }) => {
  const [cover, setCover] = useState(() => localCover(title));

  useEffect(() => {
    let ignore = false;
    const local = localCover(title);
    setCover(local);
    if (!local) {
      findCover(title)
        .then((found) => !ignore && setCover(found))
        .catch(() => {});
    }
    return () => {
      ignore = true;
    };
  }, [title]);

  if (cover) {
    return (
      <img
        src={cover}
        alt=""
        loading="lazy"
        className="book-cover"
        onError={() => setCover(null)}
      />
    );
  }

  // No cover found: a plain cloth-bound book with its title
  const color = COLORS[title.length % COLORS.length];
  return (
    <span className="book-cover book-cover--blank" style={{ background: color }} aria-hidden="true">
      {title}
    </span>
  );
};

export default BookCover;
