#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -n "${ANDROID_HOME:-}" ]]; then
  adb_bin="$ANDROID_HOME/platform-tools/adb"
else
  adb_bin="$(command -v adb)"
fi
if [[ -n "${ANDROID_SERIAL:-}" ]]; then
  device=(-s "$ANDROID_SERIAL")
else
  device=(-e)
fi
"$adb_bin" "${device[@]}" get-state >/dev/null
"$project_dir/android/gradlew" -p "$project_dir/android" \
  :app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug
"$adb_bin" "${device[@]}" install -r "$project_dir/android/app/build/outputs/apk/debug/app-debug.apk"
"$adb_bin" "${device[@]}" install -r -t "$project_dir/android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk"
result_file="$(mktemp -t pandora-emulator-tests.XXXXXX)"
trap 'rm -f "$result_file"' EXIT
"$adb_bin" "${device[@]}" shell am instrument -w \
  pandora.fashmuyhee.dev.test/androidx.test.runner.AndroidJUnitRunner | tee "$result_file"
# adb exits successfully even when the Android test runner reports failed assertions.
if ! grep -Eq '^OK \([0-9]+ tests?\)' "$result_file"; then
  exit 1
fi
"$adb_bin" "${device[@]}" shell am start -n pandora.fashmuyhee.dev/.MainActivity
