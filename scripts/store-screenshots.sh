#!/bin/bash
# Takes store screenshots, light and dark.
#   scripts/store-screenshots.sh           Play Store, running Android emulator, 1080×2160
#   scripts/store-screenshots.sh android   same as above
#   scripts/store-screenshots.sh ios       App Store, 6.9″ iPhone and 13″ iPad simulators,
#                                          English, Sinhala and Tamil
# Needs the development build installed and Metro started with the ad banner switched off:
#   EXPO_PUBLIC_STORE_SCREENSHOTS=true npx expo start --dev-client -c
# The launch screen images come from design/store/render.sh.
# Apple sizes checked Dec 26, 2026: 6.9″ iPhone 1320×2868, 1290×2796 or 1260×2736;
# 13″ iPad 2064×2752 or 2048×2732.
set -euo pipefail
cd "$(dirname "$0")/.."
PLATFORM="${1:-android}"

android_screenshots() {
  local output=.maestro/output/store

  restore_android() {
    adb shell wm size reset
    adb shell wm density reset
    adb shell am broadcast -a com.android.systemui.demo -e command exit >/dev/null
  }
  trap restore_android EXIT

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

  rm -rf "$output"
  local scheme
  for scheme in Light Dark; do
    maestro test .maestro/store/screenshots.yaml -e SCHEME="$scheme" --test-output-dir "$output/$scheme"
  done
  find "$output" -name '*.png' -exec mv {} "$output" \;
  ls "$output"/*.png
}

require_macos() {
  if [ "$(uname -s)" != Darwin ]; then
    echo "iOS store screenshots need a Mac with Xcode simulators." >&2
    exit 1
  fi
  command -v xcrun >/dev/null
  command -v maestro >/dev/null
}

latest_ios_runtime() {
  xcrun simctl list runtimes available | awk '/iOS/ { id=$NF } END { print id }'
}

device_udid() {
  local name="$1"
  xcrun simctl list devices available | awk -v name="$name" '
    index($0, name) {
      if (match($0, /\([A-F0-9-]{36}\)/)) {
        print substr($0, RSTART + 1, RLENGTH - 2)
        exit
      }
    }
  '
}

find_named_device() {
  local pattern="$1"
  xcrun simctl list devices available | awk -v pattern="$pattern" '
    $0 ~ pattern {
      if (match($0, /\([A-F0-9-]{36}\)/)) {
        print substr($0, RSTART + 1, RLENGTH - 2)
        exit
      }
    }
  '
}

ensure_device() {
  local preferred_name="$1"
  local pattern="$2"
  shift 2
  local udid runtime device_type

  udid="$(device_udid "$preferred_name")"
  if [ -n "$udid" ]; then
    printf '%s\n' "$udid"
    return
  fi

  udid="$(find_named_device "$pattern")"
  if [ -n "$udid" ]; then
    printf '%s\n' "$udid"
    return
  fi

  runtime="$(latest_ios_runtime)"
  if [ -z "$runtime" ]; then
    echo "No available iOS simulator runtime." >&2
    exit 1
  fi

  for device_type in "$@"; do
    if udid="$(xcrun simctl create "$preferred_name" "$device_type" "$runtime" 2>/dev/null)"; then
      printf '%s\n' "$udid"
      return
    fi
  done

  echo "Could not find or create a simulator for $preferred_name." >&2
  exit 1
}

require_development_build() {
  local udid="$1"
  if ! xcrun simctl get_app_container "$udid" com.gayanwitharana.lankadina >/dev/null 2>&1; then
    echo "Install the development build on simulator $udid first." >&2
    echo "Boot that simulator, then run npm run ios." >&2
    exit 1
  fi
}

boot_device() {
  local udid="$1"
  xcrun simctl boot "$udid" >/dev/null 2>&1 || true
  xcrun simctl bootstatus "$udid" -b
  require_development_build "$udid"
  xcrun simctl status_bar "$udid" override \
    --time "9:41" \
    --dataNetwork wifi \
    --wifiMode active \
    --wifiBars 3 \
    --cellularMode active \
    --cellularBars 4 \
    --batteryState charged \
    --batteryLevel 100
}

assert_screenshot_size() {
  local file="$1"
  local allowed="$2"
  local width height
  width="$(sips -g pixelWidth "$file" | awk '/pixelWidth/ { print $2 }')"
  height="$(sips -g pixelHeight "$file" | awk '/pixelHeight/ { print $2 }')"
  case " ${allowed} " in
    *" ${width}x${height} "*) ;;
    *)
      echo "$file is ${width}x${height}, not one of: $allowed" >&2
      exit 1
      ;;
  esac
}

capture_ios_device() {
  local udid="$1"
  local folder="$2"
  local allowed_sizes="$3"
  local output=".maestro/output/store/ios/${folder}"
  local language scheme_label system_label source_hidden prefix scheme

  boot_device "$udid"
  rm -rf "$output"
  mkdir -p "$output"

  while IFS='|' read -r language scheme_label_light scheme_label_dark system_label source_hidden prefix; do
    for scheme in Light Dark; do
      if [ "$scheme" = Light ]; then
        scheme_label="$scheme_label_light"
      else
        scheme_label="$scheme_label_dark"
      fi
      maestro test --device "$udid" .maestro/store/screenshots-ios.yaml \
        -e LANGUAGE="$language" \
        -e SCHEME="$scheme" \
        -e SCHEME_LABEL="$scheme_label" \
        -e SYSTEM_LABEL="$system_label" \
        -e SOURCE_HIDDEN="$source_hidden" \
        -e PREFIX="${prefix}-${scheme}" \
        --test-output-dir "$output/${prefix}-${scheme}"
    done
  done <<'EOF'
English|Light|Dark|System|.*Ministry.*|en
සිංහල|ආලෝකමත්|අඳුරු|දුරකථනය අනුව|.*අමාත්‍යාංශය.*|si
தமிழ்|வெளிர்|இருண்ட|தானியங்கு|.*Ministry.*|ta
EOF

  find "$output" -name '*.png' -exec mv {} "$output" \;
  local png
  for png in "$output"/*.png; do
    assert_screenshot_size "$png" "$allowed_sizes"
  done
  ls "$output"/*.png
}

ios_screenshots() {
  require_macos

  local iphone_udid ipad_udid
  iphone_udid="$(ensure_device \
    "Lankadina Store iPhone 6.9" \
    "iPhone (1[6-9] Pro Max|1[6-9] Plus|Air)" \
    "iPhone 18 Pro Max" \
    "iPhone 17 Pro Max" \
    "iPhone Air" \
    "iPhone 16 Pro Max" \
    "iPhone 16 Plus")"
  ipad_udid="$(ensure_device \
    "Lankadina Store iPad 13" \
    "iPad Pro 13-inch|iPad Air 13-inch" \
    "iPad Pro 13-inch (M5)" \
    "iPad Pro 13-inch (M4)" \
    "iPad Air 13-inch (M4)" \
    "iPad Air 13-inch (M3)")"

  restore_ios() {
    xcrun simctl status_bar "$iphone_udid" clear >/dev/null 2>&1 || true
    xcrun simctl status_bar "$ipad_udid" clear >/dev/null 2>&1 || true
  }
  trap restore_ios EXIT

  capture_ios_device "$iphone_udid" iphone-6.9 "1320x2868 1290x2796 1260x2736"
  capture_ios_device "$ipad_udid" ipad-13 "2064x2752 2048x2732"
}

case "$PLATFORM" in
  android) android_screenshots ;;
  ios) ios_screenshots ;;
  *)
    echo "Usage: scripts/store-screenshots.sh [android|ios]" >&2
    exit 1
    ;;
esac
