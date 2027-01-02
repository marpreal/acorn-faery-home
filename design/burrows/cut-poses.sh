#!/bin/bash
# Cuts out the pictures of poses.py: cut-poses.sh FOLDER. Every pose keeps the
# size and the middle of its picture, and stands on the bottom of it, so that one
# can take the place of another.
IN=$1; OUT=$(cd "$(dirname "$0")/../../src/assets/images" && pwd)
# name, tolerance, and what else to clear
clear() { magick "$IN/$1.png" -alpha off -bordercolor white -border 2 -alpha set -fuzz "$2" -fill none -draw "alpha 0,0 floodfill" -shave 2x2 "${@:3}" \( +clone -alpha extract -morphology Erode Disk:1.2 -blur 0x0.7 \) -compose CopyOpacity -composite miff:-; }
# size of the picture, size of the file, file
stand() { magick - -gravity south -background none -define trim:edges=south -trim +repage -extent "$1" -resize "$2" -quality 84 "$OUT/$3.webp"; }

for pose in stand walk-1 walk-2 throw-1 throw-2 laugh-1 laugh-2 fly; do clear fairy-$pose 4% -fuzz 1.2% -transparent white | stand 640x768 420x fairy/$pose & done
clear fairy-sit 4% | stand 640x768 420x fairy/sit &
# Without the twig that floats in front of her
clear fairy-smell 4% -fuzz 1.2% -transparent white -channel A -region 130x160+464+284 -evaluate set 0 +region +channel | stand 640x768 420x fairy/smell &
clear foxglove 4% | magick - -trim +repage -resize x300 -quality 84 "$OUT/fairy/foxglove.webp" &
# As low as the one where she sits
clear toadstool 4% | magick - -trim +repage -resize 300x215! -quality 84 "$OUT/fairy/toadstool.webp" &
magick "$IN/forest.png" -crop 840x460+28+26 +repage -resize 800x -quality 80 "$OUT/fairy/forest.webp" &

# The animals, as big as in the pictures of cut.sh that they share a place with
# size of the animal, size of the picture, file
fit() { magick - -trim +repage -resize "$1" -background none -gravity south -extent "$2" -quality 85 "$OUT/$3.webp"; }
for pose in taste wipe scold; do clear mole-$pose 5% | stand 640x640 432x kitchen/mole-$pose & done
clear mouse-walk 5% | fit x240 280x380 kitchen/mouse-walk &
clear mouse-wave 5% | fit x250 280x380 kitchen/mouse-wave &
clear pie 5% | fit 200x 200x150 kitchen/pie &
clear squirrel-run 5% | fit 390x 400x300 kitchen/squirrel-run &
clear squirrel-sneak 5% | fit x250 400x300 kitchen/squirrel-sneak &
for pose in read think shelve; do clear ape-$pose 5% | stand 640x800 320x library/ape-$pose & done
for pose in yawn write idea; do clear frog-$pose 5% | stand 576x576 330x library/frog-$pose & done
clear owl-side 5% | fit x262 220x287 library/owl-side &
clear porter-walk 5% | fit x215 440x340 library/porter-walk &
clear porter-fall 5% | fit x240 440x340 library/porter-fall &
wait
