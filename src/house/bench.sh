
b(){ t=$1${2:+-$2}; env/bin/python bench.py $1 1 ${3:-64} $2 2>&1 | grep -E "DONE|SCREEN|rror"; }
b amps 0; b drop "" 80; b solar full 48; b solar empty 48; b battery full; b battery empty; b amps 1; b amps 2; echo BENCHALL
