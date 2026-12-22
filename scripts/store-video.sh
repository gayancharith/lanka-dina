#!/bin/sh
# Records the store listing video (portrait, 1080×2160, under a minute) on the running Android emulator: a
# light-mode walkthrough that ends with the phone switching to dark mode. Maestro only prepares the app; the
# walkthrough uses plain adb commands so every scene lasts exactly as long as planned. Needs the same setup as
# store-screenshots.sh:
#   EXPO_PUBLIC_STORE_SCREENSHOTS=true npx expo start --dev-client -c
set -e
cd "$(dirname "$0")/.."
OUTPUT=.maestro/output/store-video
export ANDROID_SERIAL="${ANDROID_SERIAL:-emulator-5554}"
DEVICE_FILE=/sdcard/lankadina-store.mp4

restore() {
  adb shell pkill -INT screenrecord 2>/dev/null || true
  adb shell cmd connectivity airplane-mode disable >/dev/null 2>&1 || true
  adb shell cmd uimode night no >/dev/null || true
  adb shell wm size reset || true
  adb shell wm density reset || true
  adb shell am broadcast -a com.android.systemui.demo -e command exit >/dev/null || true
}
trap restore EXIT

demo() {
  adb shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null
}

open() {
  adb shell am start -a android.intent.action.VIEW -d "'lankadina://$1'" com.gayanwitharana.lankadina >/dev/null
  sleep "$2"
}

adb reverse tcp:8081 tcp:8081
adb shell cmd uimode night no >/dev/null
adb shell wm size 1080x2160
adb shell wm density 420
adb shell settings put global sysui_demo_allowed 1
demo enter
demo clock -e hhmm 0900
demo battery -e level 100 -e plugged false
demo network -e wifi show -e level 4 -e mobile hide
demo notifications -e visible false

mkdir -p "$OUTPUT"
maestro test --device "$ANDROID_SERIAL" .maestro/store/video-setup.yaml --test-output-dir "$OUTPUT/logs"
sleep 2

adb shell rm -f "$DEVICE_FILE"
adb shell screenrecord --size 1080x2160 --bit-rate 16000000 "$DEVICE_FILE" &
RECORDER=$!
sleep 5
adb shell input swipe 900 1000 180 1000 350
sleep 2.5
adb shell input swipe 180 1000 900 1000 350
sleep 2
open "day/2026-12-23" 4
adb shell input keyevent KEYCODE_BACK
sleep 1.5
open "?now=2027-04-14T19:00" 6
open "?now=2027-05-19T09:00" 5
open "nakath?view=avurudu&now=off" 4.5
open "nakath?view=today" 4
open "upcoming" 4.5
open "?now=2026-12-15T09:00" 2.5
adb shell cmd uimode night yes >/dev/null
sleep 11
adb shell pkill -INT screenrecord || true
wait "$RECORDER" || true
sleep 1
adb pull "$DEVICE_FILE" "$OUTPUT/lankadina-store.mp4"

maestro test --device "$ANDROID_SERIAL" .maestro/store/video-restore.yaml --test-output-dir "$OUTPUT/logs"
ls -lh "$OUTPUT/lankadina-store.mp4"
