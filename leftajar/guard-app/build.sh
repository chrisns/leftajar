#!/bin/bash
# Builds the guard app with the Android SDK's own tools: no Gradle, and nothing is downloaded. KEY and KEY_PASS_FILE sign it. Without them it
# gets a throwaway key, for a pretend device only.
set -euo pipefail
cd "$(dirname "$0")"
S=${GUARD_SDK:-/opt/homebrew/share/android-commandlinetools}
BT=$S/build-tools/$(ls "$S/build-tools" | sort -V | tail -1); AJ=$S/platforms/android-36/android.jar
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}; J=$JAVA_HOME/bin
rm -rf out; mkdir -p out/cls out/dex out/check
# The parts with no Android in them are tried on this computer first.
P=app/java/com/leftajar/guard
"$J/javac" -Xlint:all,-options,-serial -Werror -source 17 -target 17 -d out/check $P/{Watcher,Allowed,Secret,Line}.java check/Check.java
"$J/java" -cp out/check com.leftajar.guard.Check
"$BT/aapt2" compile --dir app/res -o out/app.zip
"$BT/aapt2" link -I "$AJ" --manifest app/AndroidManifest.xml --min-sdk-version 30 --target-sdk-version 36 --version-code "${CODE:-1}" --version-name "${CODE:-1}" -o out/base.apk out/app.zip
"$J/javac" -Xlint:all,-options,-serial,-deprecation,-classfile -Werror -source 17 -target 17 -cp "$AJ" -d out/cls $P/*.java
"$BT/d8" --release --min-api 30 --lib "$AJ" --output out/dex $(find out/cls -name '*.class')
cp out/base.apk out/u.apk; (cd out/dex && zip -q ../u.apk classes.dex)
"$BT/zipalign" -f -P 16 4 out/u.apk out/a.apk
if [ -z "${KEY:-}" ]; then
  KEY=out/throwaway.jks; KEY_PASS_FILE=out/throwaway.txt; echo throwaway > $KEY_PASS_FILE
  "$J/keytool" -genkeypair -keystore $KEY -storepass throwaway -alias t -keyalg RSA -keysize 2048 -validity 30 -dname CN=throwaway 2>/dev/null
fi
"$BT/apksigner" sign --ks "$KEY" --ks-pass "file:${KEY_PASS_FILE:?a file with its password}" --out out/guard.apk out/a.apk
"$BT/apksigner" verify out/guard.apk; "$BT/aapt2" dump badging out/guard.apk | grep -E "^package|[sS]dk|launch"; ls -la out/guard.apk
