export EP=09 OUT=$PWD/../o6
cat ep/09[a-d].txt > ep/09.txt 2>/dev/null; node render.js json > ep.json 2>err.txt || grep -a "Error" err.txt
python3 words9.py | cut -c1-700
