#!/bin/sh
# Builds the Android release variant, checks the permissions it asks for and runs the release smoke flow
# on the emulator. Dev builds hide release-only breakage (minified code, ProGuard), so run this before
# every production build. It replaces the installed development build; run `npm run android` afterwards.
set -e
cd "$(dirname "$0")/.."
export ANDROID_SERIAL="${ANDROID_SERIAL:-emulator-5554}"
MANIFEST=android/app/build/intermediates/merged_manifests/release/processReleaseManifest/AndroidManifest.xml
ALLOWED=docs/android-permissions.txt
OUTPUT=.maestro/output/release
PERMISSIONS=.maestro/output/release-permissions.txt

npx expo run:android --variant release --no-bundler

mkdir -p .maestro/output
[ -f "$MANIFEST" ] || { echo "No release manifest at $MANIFEST"; exit 1; }
node scripts/list-android-permissions.mjs "$MANIFEST" > "$PERMISSIONS"
if ! diff -u "$ALLOWED" "$PERMISSIONS"; then
  echo "The release build asks for different Android permissions than $ALLOWED."
  echo "Check each new one against Play policy and site/privacy.html, then update $ALLOWED."
  exit 1
fi

rm -rf "$OUTPUT"
maestro test --device "$ANDROID_SERIAL" .maestro/release --test-output-dir "$OUTPUT"
