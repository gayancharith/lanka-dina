#!/bin/sh
# Renders the Play Store feature graphic (1024×500), high-res icon (512×512) and the launch screen in
# light and dark at the screenshot size (1080×2160) into this folder. Needs Google Chrome.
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
# The launch screen as app.json's expo-splash-screen draws it: the 96dp icon centered on the background,
# at the screenshot script's density of 420 (96dp = 252px).
splash() {
  printf '<!doctype html><style>html,body{margin:0;height:100%%;background:%s}body{display:flex;align-items:center;justify-content:center}img{width:252px;height:252px}</style><img src="../../assets/images/splash-icon.png">' "$1" > splash.html
  screenshot splash.html 1080,2160 "$2"
}
screenshot feature-graphic.html 1024,500 feature-graphic.png
screenshot icon.html 512,512 icon-512.png
splash '#FFFFFF' splash-light.png
splash '#0F1115' splash-dark.png
rm icon.html splash.html
