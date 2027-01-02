#!/bin/sh
# Builds img/boards/ads.jpg (1920 x 2730): the 18 game thumbnails (640 x 320, three in a row) and under them one still of each billboard film (480 x 270, four in a row).
# The order must match GAMES and CLIPS in avboards.js. Run from the main folder after a thumbnail changes: sh tools/boards.sh
t=$(mktemp -d); i=10
for k in kart floor ouwad nightguard golf inside wedding sports oddone shou yaard bouta feud brain ensan run draw meme; do ffmpeg -v error -y -i img/thumbs/$k.jpg -vf scale=640:320:flags=lanczos $t/g$i.png; i=$((i+1)); done
i=10
for c in ads/s02:19 ads/s03:5 ads/s05:1.5 ads/s07:2.5 ads/s09:29 ads/s10:28.5 ads/s11:28.5 ads/s13:28.5 ads/s14:28.5 ads/s15:28.5 films/trailer-w:53 films/trailer2-w:58.5; do ffmpeg -v error -y -ss ${c#*:} -i img/${c%:*}.mp4 -frames:v 1 -vf scale=480:270:flags=lanczos $t/c$i.png; i=$((i+1)); done
ffmpeg -v error -y -start_number 10 -i $t/g%d.png -vf tile=3x6 -frames:v 1 $t/a.png; ffmpeg -v error -y -start_number 10 -i $t/c%d.png -vf tile=4x3 -frames:v 1 $t/b.png
ffmpeg -v error -y -i $t/a.png -i $t/b.png -filter_complex vstack -q:v 3 img/boards/ads.jpg; rm -r $t
