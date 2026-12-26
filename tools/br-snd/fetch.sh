#!/bin/bash
# Collects the source recordings for build.py: fetch.sh <folder>. Needs git and about 2 GB.
set -e
D=${1:?folder}; mkdir -p "$D/raw"; cd "$D"
repo() { [ -d "$2" ] || git clone -q --filter=blob:none --no-checkout "https://github.com/$1" "$2"; }
repo buddingmonkey/FreeFirearmsSFXLibrary ffl
repo facebookincubator/Meta-open-sound meta
repo Robj1925/free-sfx-library sfx
repo rafaelmardojai/blanket blanket
repo funcoder/omarchy-ambient oma
repo Deases/GunLib gunlib
get() { [ -s "raw/$3" ] || git -C "$1" cat-file blob "HEAD:$2" > "raw/$3"; }
# build.py names every file it needs; look each one up in the collections
python3 - "$(dirname "$(readlink -f "$0")")/build.py" > want.txt <<'P'
import re, sys
s = open(sys.argv[1]).read()
print('\n'.join(sorted(set(re.findall(r"[\w./-]+\.(?:ogg|wav)", s)))))
P
echo "single files named in build.py are in want.txt; guns come from 'Master Tracks/<gun>/<letter>_<n>.wav'"
while read -r p; do f=$(basename "$p"); get ffl "$p" "$f"; done < <(git -C ffl ls-tree -r --name-only HEAD 'Master Tracks' | grep '\.wav$')
while read -r p; do get meta "$p" "$(basename "$p")"; done < <(git -C meta ls-tree -r --name-only HEAD corpora/oculus-audio-pack/ogg)
while read -r p; do get sfx "$p" "$(basename "$p")"; done < <(git -C sfx ls-tree -r --name-only HEAD sounds/lavender-cc0-sounds | grep -E '\.(ogg|wav)$')
for n in wind; do get blanket "data/resources/sounds/$n.ogg" "bl_$n.ogg"; get oma "sounds/$n.ogg" "om_$n.ogg"; done
get gunlib sounds/explosion.ogg gl_explosion.ogg
