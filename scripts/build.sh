#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist/guide dist/plaza dist/play
cp play/arcade.mjs dist/play/
cp plaza/tables.mjs plaza/mafia.mjs plaza/ludo.mjs plaza/splash.mjs dist/plaza/
cp guide/*.mp3 dist/guide/
cp docs/stars.png install.html docs/install-iphone.png docs/install-android.png dist/
cp index.html manifest.webmanifest island-192.png island-512.png qr.js scan.js scan.wasm admin.html _worker.js _headers dist/
echo '{"version":1,"include":["/api/*"],"exclude":[]}' > dist/_routes.json
