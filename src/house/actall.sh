# every moment at full quality, two at a time
cd "$(dirname "$0")"; PY=${PY:-env/bin/python}
export PY
{ for i in 0 1 2 3 4 5; do echo breaker $i $(python3 -c "print($i/5)") .50,.34,.61,.60; done
  for i in 0 1 2 3 4 5 6; do echo battery $i $(python3 -c "print($i/6)") .375,.03,.745,.69; done
  for i in 0 1 2 3 4 5 6 7 8 9 10 11; do echo diesel $i $(python3 -c "print($i/11)") .355,.17,.50,.48; done
  echo pump 0 0; echo dim 0 0; echo build 0 0; echo build 1 1; } | xargs -P 2 -L 1 sh -c '$PY acts.py $0 1 72 act-$0-$1 $2 $3 2>&1 | grep -E "^DONE|rror"'
echo ACTSDONE
