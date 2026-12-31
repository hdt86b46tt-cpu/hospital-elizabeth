cd /tmp/claude-0/s/960392562722/scratchpad; [ -f rec/str0.mp4 ]||mv rec/str.mp4 rec/str0.mp4
ffmpeg -v error -y -i rec/str0.mp4 -vf "eq=gamma=1.25:contrast=1.03:saturation=1.03" -c:v libx264 -preset veryfast -crf 14 -pix_fmt yuv420p rec/str.mp4
python3 tools/film.py && bash tools/enc.sh && echo FILMFERTIG
