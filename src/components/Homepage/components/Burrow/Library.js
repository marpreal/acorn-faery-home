import React from "react";
import book from "../../../../assets/images/library/book.webp";
import frog from "../../../../assets/images/library/frog.webp";
import librarian from "../../../../assets/images/library/librarian.webp";
import owl from "../../../../assets/images/library/owl.webp";
import owlAsleep from "../../../../assets/images/library/owl-asleep.webp";
import porter from "../../../../assets/images/library/porter.webp";
import room from "../../../../assets/images/library/room.webp";
import Burrow from "./Burrow";
import "./Library.css";

// Inside a hollow tree: the librarian puts the books in order, a frog studies,
// an owl nods off on the roof and a mole brings more books than it can carry
const Library = () => (
  <Burrow name="library">
    <span className="library__owl">
      <img src={owl} alt="" />
      <img src={owlAsleep} alt="" />
    </span>
    <img src={room} alt="" className="burrow__room" />
    <span className="burrow__glow library__lantern" />
    <span className="library__librarian">
      <img src={librarian} alt="" />
    </span>
    <img src={book} alt="" className="library__book" />
    <img src={book} alt="" className="library__book library__book--second" />
    <img src={book} alt="" className="library__book library__book--third" />
    <span className="burrow__glow library__candle" />
    <span className="library__frog">
      <img src={frog} alt="" />
    </span>
    <span className="burrow__floor library__floor">
      <span className="burrow__walker library__porter">
        <img src={porter} alt="" />
      </span>
    </span>
  </Burrow>
);

export default Library;
