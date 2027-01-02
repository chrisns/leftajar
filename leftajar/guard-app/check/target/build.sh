#!/bin/bash
# Four pretend apps for device.ts, signed with the throwaway key that ../../build.sh made.
set -euo pipefail
cd "$(dirname "$0")"
S=${GUARD_SDK:-/opt/homebrew/share/android-commandlinetools}; BT=$S/build-tools/$(ls "$S/build-tools" | sort -V | tail -1); AJ=$S/platforms/android-36/android.jar
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}; O=../../out/target; rm -rf $O; mkdir -p $O/cls $O/dex
"$JAVA_HOME/bin/javac" -nowarn -source 17 -target 17 -cp "$AJ" -d $O/cls src/Target.java 2>/dev/null
"$BT/d8" --min-api 30 --lib "$AJ" --output $O/dex $(find $O/cls -name '*.class')
# VLC has the name of the one app that may be pictured. It is not VLC.
for app in "chess Chess com.example.chess" "sums Sums com.example.sums" "shy Shy com.example.shy" "vlc VLC org.videolan.vlc"; do set -- $app
  sed "s/com.example.NAME/$3/; s/LABEL/$2/" AndroidManifest.xml > $O/$1.xml
  # One that asks Android to hide whatever is drawn over it.
  [ $1 != shy ] || sed -i.was 's|<application|<uses-permission android:name="android.permission.HIDE_OVERLAY_WINDOWS"/><application|' $O/$1.xml
  "$BT/aapt2" link -I "$AJ" --manifest $O/$1.xml --min-sdk-version 30 --target-sdk-version 36 --version-code 1 --version-name 1 -o $O/$1.u.apk
  (cd $O/dex && zip -q ../$1.u.apk classes.dex); "$BT/zipalign" -f 4 $O/$1.u.apk $O/$1.a.apk
  "$BT/apksigner" sign --ks ../../out/throwaway.jks --ks-pass pass:throwaway --out $O/$1.apk $O/$1.a.apk
done
