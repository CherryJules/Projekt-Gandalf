#!/usr/bin/env bash
# Baut aus der Web-App eine Android-APK (Capacitor). Läuft in GitHub Actions (Linux).
# Erwartet: Node, JDK 21, Android SDK (ANDROID_HOME), VERSION_CODE und VERSION_NAME.
# Ergebnis: apk/Druckwerk-unsigned.apk (wird danach im Workflow signiert).
set -euo pipefail
cd "$(dirname "$0")"

rm -rf www android
mkdir -p www
cp -r ../index.html ../app.js ../app.css ../manifest.json ../icons ../fonts www/

npm install --no-audit --no-fund
npx cap add android
npx cap sync android

# Eigenes App-Icon statt Capacitor-Standard
for ordner in res/mipmap-*; do
  cp "$ordner"/*.png "android/app/src/main/$ordner/"
done
rm -rf android/app/src/main/res/mipmap-anydpi-v26

# Versionsnummer: muss bei jedem Update steigen, sonst lässt Android die Aktualisierung nicht zu
sed -i -E "s/versionCode [0-9]+/versionCode ${VERSION_CODE}/; s/versionName \"[^\"]*\"/versionName \"${VERSION_NAME}\"/" \
  android/app/build.gradle
grep -E "versionCode|versionName" android/app/build.gradle

(cd android && ./gradlew assembleRelease --no-daemon --stacktrace)
cp android/app/build/outputs/apk/release/app-release-unsigned.apk Druckwerk-unsigned.apk
echo "APK gebaut: $(pwd)/Druckwerk-unsigned.apk"
