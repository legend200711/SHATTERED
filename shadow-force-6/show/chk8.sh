export EP=08 OUT=$PWD/../o6
cat ep/08[a-d].txt > ep/08.txt 2>/dev/null; node render.js json > ep.json 2>err.txt || grep -a "Error" err.txt
python3 words8.py | cut -c1-700
