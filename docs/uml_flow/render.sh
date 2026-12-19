#!/bin/sh
# usage: render.sh name scale  -> name.png (chụp từ SVG bằng Edge headless)
n=$1; s=${2:-2}
V=$(grep -oE '<svg [^>]*viewBox="0 0 [0-9]+ [0-9]+"' $n.svg | head -1 | grep -oE 'viewBox="0 0 [0-9]+ [0-9]+"')
W=$(echo $V | awk '{print $3}'); H=$(echo $V | awk '{print $4}' | tr -d '"')
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=$s --window-size=$W,$H --screenshot="$(cygpath -w $PWD/$n.png)" "file:///$(cygpath -m $PWD/$n.svg)" >/dev/null 2>&1
echo "$n ${W}x${H}"
