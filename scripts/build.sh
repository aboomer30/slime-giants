#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
cp docs/stars.png dist/
cp index.html qr.js admin.html _worker.js _headers dist/
echo '{"version":1,"include":["/api/*"],"exclude":[]}' > dist/_routes.json
