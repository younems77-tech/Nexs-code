#!/bin/sh
# Fabrique appli/Nexs.apk. La clé de signature n'est PAS dans ce dépôt : NEXS_CLE=chemin.jks NEXS_MDP=mot-de-passe
# Outils (Ubuntu) : aapt apksigner zipalign dalvik-exchange libandroid-23-java et un JDK.
set -e; cd "$(dirname "$0")/.."; node construire.mjs
NOM=$(node -p "JSON.parse(require('fs').readFileSync('appli/version.json')).nom"); CODE=$(node -p "JSON.parse(require('fs').readFileSync('appli/version.json')).code")
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; T=$(mktemp -d); mkdir "$T/c"
javac -nowarn -encoding UTF-8 -source 8 -target 8 -bootclasspath "$J" -d "$T/c" appli/src/nexs/*.java
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/c"
aapt package -f -M appli/AndroidManifest.xml -S appli/res -A appli/assets -I "$J" -F "$T/a.apk" -0 arsc --min-sdk-version 24 --target-sdk-version 34 --version-code "$CODE" --version-name "$NOM"
mkdir -p "$T/lib/arm64-v8a"; cp "${NEXS_MOTEUR:?moteur llama-server pour Android, voir appli/MOTEUR.txt}" "$T/lib/arm64-v8a/libnexs.so"
(cd "$T" && aapt add a.apk classes.dex lib/arm64-v8a/libnexs.so >/dev/null); zipalign -f -p 4 "$T/a.apk" "$T/b.apk"
apksigner sign --ks "$NEXS_CLE" --ks-pass env:NEXS_MDP --out appli/Nexs.apk "$T/b.apk"; rm -f appli/Nexs.apk.idsig; apksigner verify -v appli/Nexs.apk; rm -rf "$T"
