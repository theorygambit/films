#!/bin/sh
# Joins the rendered chunks and adds the music. Output: out/game-theory-promo.mp4
cd "$(dirname "$0")/../out" || exit 1
ls c*.mp4 | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy v.mp4
ffmpeg -v error -y -i v.mp4 -i ../audio/music.mp3 -map 0:v -map 1:a -c:v copy \
  -af "afade=t=out:st=56.7:d=1.4,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart game-theory-promo.mp4
