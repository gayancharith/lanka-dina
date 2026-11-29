#!/bin/sh
# Renders the Play Store feature graphic (1024×500) and high-res icon (512×512) into this folder. Needs Google Chrome.
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
screenshot() {
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --virtual-time-budget=2000 \
    --window-size="$2" --screenshot="$PWD/$3" "file://$PWD/$1" >/dev/null 2>&1
  echo "$3"
}
printf '<!doctype html><style>html,body{margin:0}img{display:block;width:512px;height:512px}</style><img src="../icon/icon.svg">' > icon.html
screenshot feature-graphic.html 1024,500 feature-graphic.png
screenshot icon.html 512,512 icon-512.png
rm icon.html
