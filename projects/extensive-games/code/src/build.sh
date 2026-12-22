#!/usr/bin/env bash
# Builds out/extensive-games.mp4 (1080x1350). Run from anywhere: bash src/build.sh
# Needs narration/slide-01..05.mp3 and audio/music.mp3. The five scenes render in parallel (heavy on CPU and RAM).
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
for i in 0 1 2 3 4; do python3 src/render.py video $i & done; wait   # out/scene1..5.mp4 + out/sfx1..5.json
python3 src/audio.py                                                   # voice + music + sfx -> out/final_audio.wav
cd out
printf "file scene1.mp4\nfile scene2.mp4\nfile scene3.mp4\nfile scene4.mp4\nfile scene5.mp4\n" > l.txt
ffmpeg -v error -y -f concat -safe 0 -i l.txt -i final_audio.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 20 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest extensive-games.mp4
rm -f l.txt scene*.tmp.mp4
