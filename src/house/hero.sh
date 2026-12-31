
k(){ n=$1; h=$2; tag=$3; [ -s out/hero-$n$tag.exr ] || HERO=$h TAG=$tag env/bin/python cards.py $n ${S:-1} 48 2>&1 | grep -E "DONE|rror"; }
g(){ n=$1; h=$2; tag=$3; [ -s out/hero-$n$tag.exr ] || HERO=$h TAG=$tag env/bin/python render.py $n wide ${S:-1} 48 2>&1 | grep -E "DONE|rror"; }
k charger 0; UP=.2 ZOOM=1.12 k office .2; k board .2; k smart .1; k pumps .12
g home .1; g solar 0; g gen .16; g strike .14; g cctv .26
CAM=.36,1.12,.05,.68,.86,-1.25,38,3.2,.55,.88,-1.2 k charger 0 c
CAM=-3.9,1.5,-1.0,-.5,.95,-5.2,44,0 k smart 0 c
CAM=.36,1.12,.05,.68,.86,-1.25,38,3.2,.55,.88,-1.2 S=1.3 k charger 0 tall  # the phone card for electric vehicles, cropped 900 by 1300 from the middle
g pit 0 c; ZOOM=.55 g cctv .02 c; echo HEROQ
