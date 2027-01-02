The kitchen (mouse, mole and squirrel) and the library (orangutan, frog, owl and
mole) that pop up in a corner. Painted with Z-Image Turbo by `paintings.py` and
cut out by `cut.sh`. The kitchen, its squirrel and the mouse with the pie were
painted before, in the same style.

`squirrels` is the plate on the empty pages of the recipe book (seed 21). Its paper
is turned white so that it melts into the page, and the scribble that looks like a
signature is covered:

    magick squirrels-21.png -channel R -level 0,97% -channel G -level 0,94.5% \
      -channel B -level 0,86% +channel -fill white -draw 'rectangle 537,798 604,816' \
      -quality 86 src/assets/images/squirrel-plate.webp

The poses that they act in, and the fairy who waits with you, are in `poses.py`
(seed 7, but fairy-walk-1 with 42 and fairy-walk-2 with 21) and `cut-poses.sh`. Who does what and when is in the stories of
`Kitchen.js` and `Library.js`, and in `src/components/Fairy/useFairy.js`.
