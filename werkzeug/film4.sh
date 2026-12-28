cd /tmp/claude-0/s/960392562722/scratchpad
r(){ for v in 1 2 3;do node tools/rec.js $1 1280 720 $2 24 rec $3 > logs/$1_$3.log 2>&1;grep -q ^fertig logs/$1_$3.log&&break;sleep 20;done; }
case $1 in a) r str 200 0; r fahrt 200 0;; b) r bar 37 0; r bar 200 888;; esac; echo ok > logs/ende_$1
