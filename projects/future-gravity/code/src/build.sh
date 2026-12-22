#!/usr/bin/env bash
# Builds out/video_1080p.mp4 and out/video_720p.mp4. Run from anywhere: bash src/build.sh
# Temporary parts need about 1 GB of free disk.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out; S="$PWD/src"
cd out
python3 "$S/audio.py"
python3 "$S/render.py" render 0 1930 p1.mp4 & A=$!
python3 "$S/render.py" render 1930 3860 p2.mp4 & B=$!
wait $A; wait $B
printf "file p1.mp4\nfile p2.mp4\n" > l.txt
COL="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart"
ffmpeg -v error -y -f concat -safe 0 -i l.txt -i mix.wav -map 0:v -map 1:a -vf hqdn3d=4:3:2:2 -c:v libx264 -preset fast -crf 21 -maxrate 9M -bufsize 18M -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k $COL -shortest video_1080p.mp4
ffmpeg -v error -y -i video_1080p.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 20 -maxrate 1550k -bufsize 3100k -c:a aac -b:a 160k $COL video_720p.mp4
rm p1.mp4 p2.mp4 l.txt
