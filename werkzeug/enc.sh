cd /tmp/claude-0/s/960392562722/scratchpad/rec
V="-vf hqdn3d=2.5:2:5:5 -c:v libx264 -preset medium -b:v 1330k -maxrate 3000k -bufsize 5000k -profile:v high -level 4.0 -pix_fmt yuv420p -g 48"
ffmpeg -v error -y -i gross.mp4 $V -pass 1 -an -f null - && ffmpeg -v error -y -i gross.mp4 $V -pass 2 -c:a copy -movflags +faststart ../game/film/vorher.mp4
ffmpeg -v error -y -i gross.mp4 -vf scale=480:-2 -c:v libvpx -b:v 600k -cpu-used 8 -deadline realtime -c:a libvorbis test.webm; echo ok
