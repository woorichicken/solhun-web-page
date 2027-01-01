#!/bin/zsh
# Turn a readme-demo.mjs take into demo.mp4 and demo.gif (README) and hero.mp4 with its poster (site): cursor and key labels, then the window on a dark gradient.
#   SSALT=<screenstudio-alternative-skill checkout> PYTHON=<python with Pillow> zsh readme-demo.sh <out folder>
set -eu
HERE=${0:A:h}
cd "$1"
PYTHON=${PYTHON:-python3}
CLICKS=$(grep -c '"type":"down"' demo.events.jsonl)
ffmpeg -v error -y -f concat -safe 0 -i frames.txt -vf fps=30 -c:v libx264 -crf 12 -pix_fmt yuv420p raw.mp4

# Helvetica has no ⌘ or ⇧: they come out as empty boxes.
"$PYTHON" - "$SSALT/src/polish.py" <<'PY'
import sys
source = open(sys.argv[1]).read()
font = 'FONT = "/System/Library/Fonts/Helvetica.ttc"'
assert font in source, 'polish.py changed: check the font line'
open('polish.py', 'w').write(source.replace(font, 'FONT = "/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc"'))
PY
"$PYTHON" polish.py raw.mp4 --events demo.events.jsonl --out polished.mp4 --keys --smooth-cursor > polish.log 2>&1
node ~/.claude/skills/demo-video/scripts/verify-demo.mjs raw.mp4 polished.mp4 demo.events.jsonl "$CLICKS" --no-zoom > verify.log 2>&1 || VERIFY=$?
cat verify.log
[ "${VERIFY:-0}" -eq 0 ] || exit "$VERIFY"

# The README picture is 1600 wide. The site's first screen has a 936 x 552 box: same shape, twice the pixels.
frame() { # name, window width, window height, canvas width, canvas height, crf
  "$PYTHON" "$HERE/readme-demo-frame.py" . "$1" "$2" "$3" "$4" "$5"
  ffmpeg -v error -y -i "$1-bg.png" -i polished.mp4 -i "$1-mask.png" -filter_complex \
    "[1:v]scale=$2:-2:flags=lanczos,format=rgba[w];[2:v]format=gray[m];[w][m]alphamerge[r];[0:v]loop=-1:1:0[bg];[bg][r]overlay=(W-w)/2:(H-h)/2:shortest=1,format=yuv420p[v]" \
    -map '[v]' -c:v libx264 -crf "$6" -preset slow -r 30 -movflags +faststart "$1.mp4"
}
frame demo 1480 925 1600 1026 14
frame hero 1600 1000 1920 1132 20
ffmpeg -v error -y -ss "${POSTER_AT:-7.5}" -i hero.mp4 -frames:v 1 hero-poster.png
"$PYTHON" -c "from PIL import Image; Image.open('hero-poster.png').convert('RGB').save('hero-poster.webp', quality=88, method=6)"
ffmpeg -v error -y -i demo.mp4 -filter_complex \
  "fps=12,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" demo.gif
ls -la demo.mp4 demo.gif hero.mp4 hero-poster.webp
