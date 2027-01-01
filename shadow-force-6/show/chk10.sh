export EP=10 OUT=$PWD/../o6
for p in a b c d; do python3 gen10$p.py || exit; done
cat ep/10[a-d].txt > ep/10.txt; node render.js json > ep.json 2>err.txt || grep -a "Error" err.txt
python3 words10.py | cut -c1-900
