#!/bin/bash
# Cuts the animals out of their plain background: cut.sh FOLDER
IN=$1; OUT=$(dirname "$0")/../../src/assets/images
clear() { magick "$IN/$1.png" -alpha off -bordercolor white -border 2 -alpha set -fuzz "$2" -fill none -draw "alpha 0,0 floodfill" -shave 2x2 \( +clone -alpha extract -morphology Erode Disk:1 -blur 0x0.8 \) -compose CopyOpacity -composite "${@:3}"; }
save() { clear "$1" 5% -trim +repage -resize "$3" -quality 86 "$OUT/$2.webp"; }
# What is inside of a polygon ($1: its colour, $2: the colour outside)
mole() { clear mole 5% \( -size 640x640 xc:$2 -fill $1 -draw "$3" \) \( -clone 0 -alpha extract -clone 1 -compose multiply -composite \) -delete 1 -alpha off -compose CopyOpacity -composite -resize 440x -quality 86 "$OUT/kitchen/$4.webp"; }

save board kitchen/board 300x &
save library library/room 640x &
save librarian library/librarian x420 &
clear frog 5% -trim +repage -resize x286 -background none -gravity south -extent 330x330 -quality 86 "$OUT/library/frog.webp" &
# Without the scribbled shadow between his feet
clear porter 5% -trim +repage -resize x340 -fuzz 9% -fill none -draw "alpha 141,323 floodfill" -draw "alpha 20,331 floodfill" -draw "alpha 90,334 floodfill" -draw "alpha 190,330 floodfill" -background none -gravity south -extent 440x340 -quality 86 "$OUT/library/porter.webp" &
save book library/book x150 &
# Both owls in the same place, to change one for the other
for owl in owl owl-asleep; do clear $owl 5% -crop 360x470+76+50 +repage -resize 220x -quality 86 "$OUT/library/$owl.webp" & done
# The arm with the knife apart, to chop with it
mole white black "polygon 0,60 150,60 160,290 200,318 245,325 262,345 245,400 235,412 200,418 150,425 0,425" mole-arm &
mole black white "polygon 0,60 150,60 160,290 200,318 216,322 216,416 150,425 0,425" mole &
wait
