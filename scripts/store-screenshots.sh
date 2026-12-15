#!/bin/sh
# Takes the Play Store screenshots, light and dark, on the running Android emulator at 1080×2160 (Play allows
# at most 2:1) with a clean status bar, then restores the emulator. Needs the development build installed and
# Metro started with the ad banner switched off:
#   EXPO_PUBLIC_STORE_SCREENSHOTS=true npx expo start --dev-client -c
# The launch screen images come from design/store/render.sh.
set -e
cd "$(dirname "$0")/.."
OUTPUT=.maestro/output/store

restore() {
  adb shell wm size reset
  adb shell wm density reset
  adb shell am broadcast -a com.android.systemui.demo -e command exit >/dev/null
}
trap restore EXIT

demo() {
  adb shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null
}

adb reverse tcp:8081 tcp:8081
adb shell wm size 1080x2160
adb shell wm density 420
adb shell settings put global sysui_demo_allowed 1
demo enter
demo clock -e hhmm 0900
demo battery -e level 100 -e plugged false
demo network -e wifi show -e level 4 -e mobile hide
demo notifications -e visible false

rm -rf "$OUTPUT"
for scheme in Light Dark; do
  maestro test .maestro/store/screenshots.yaml -e SCHEME="$scheme" --test-output-dir "$OUTPUT/$scheme"
done
find "$OUTPUT" -name '*.png' -exec mv {} "$OUTPUT" \;
ls "$OUTPUT"/*.png
