#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist/guide/say dist/plaza dist/play/music dist/obby dist/factory
cp obby/obby.mjs obby/city.mjs obby/kid.mjs obby/world.mjs obby/extra.mjs obby/maker.mjs obby/build.mjs obby/kids.mjs obby/friends.mjs obby/kit.mjs obby/raceway.mjs obby/hide.mjs obby/pitch.mjs obby/runway.mjs obby/park.mjs obby/pirate.mjs obby/fair.mjs obby/house.mjs obby/secret.mjs obby/freej.mjs obby/homeart.mjs obby/isle.mjs obby/blockart.mjs obby/pet.mjs obby/petart.mjs obby/jobs.mjs obby/pens.mjs obby/ramadan.mjs obby/winter.mjs obby/camp.mjs obby/fairland.mjs obby/marks.mjs obby/three.core.min.js obby/three.module.min.js obby/three.LICENSE dist/obby/
cp play/arcade.mjs play/stages.mjs play/map.mjs play/art.mjs play/diff.mjs play/sea.mjs play/beat.mjs play/track.mjs play/seek.mjs play/ball.mjs play/show.mjs play/coaster.mjs play/coasterart.mjs play/hunt.mjs play/fair.mjs play/party.mjs play/ghost.mjs play/kitchen.mjs play/home.mjs play/isle.mjs play/petcare.mjs play/secret.mjs play/freej.mjs play/foodart.mjs play/cook.mjs play/abc.mjs play/draw.mjs play/jobs.mjs play/pens.mjs play/ramadan.mjs play/winter.mjs play/music.mjs dist/play/
cp play/music/*.mp3 dist/play/music/
cp factory/factory.mjs factory/rules.mjs factory/art.mjs factory/big.mjs factory/mine.mjs factory/stall.mjs factory/lux.mjs factory/grow.mjs factory/skin.mjs factory/street.mjs factory/together.mjs factory/feel.mjs factory/feast.mjs factory/plant.mjs factory/farm.mjs factory/farmart.mjs factory/brew.mjs factory/lab.mjs dist/factory/
cp plaza/games.mjs plaza/tables.mjs plaza/mafia.mjs plaza/ludo.mjs plaza/splash.mjs dist/plaza/
cp guide/*.mp3 guide/*.jpg dist/guide/
cp guide/say/*.mp3 dist/guide/say/
cp docs/stars.png install.html docs/install-iphone.png docs/install-android.png dist/
cp manifest.webmanifest island-192.png island-512.png qr.js scan.js scan.wasm admin.html _worker.js _headers dist/
# رقم يتغير مع أي ملف يشوفه اللاعب، عشان اللعبة تعرف إن في نسخة أحدث.
v=$(cat index.html play/arcade.mjs play/stages.mjs play/map.mjs play/art.mjs play/diff.mjs play/sea.mjs play/beat.mjs play/track.mjs play/seek.mjs play/ball.mjs play/show.mjs play/coaster.mjs play/coasterart.mjs play/hunt.mjs play/fair.mjs play/party.mjs play/ghost.mjs play/kitchen.mjs play/home.mjs play/isle.mjs play/petcare.mjs play/secret.mjs play/freej.mjs play/foodart.mjs play/cook.mjs play/abc.mjs play/draw.mjs play/jobs.mjs play/pens.mjs play/ramadan.mjs play/winter.mjs play/music.mjs play/music/*.mp3 plaza/games.mjs factory/*.mjs plaza/tables.mjs plaza/mafia.mjs plaza/ludo.mjs plaza/splash.mjs guide/*.mp3 guide/say/*.mp3 obby/*.mjs obby/three*.js qr.js scan.js scan.wasm | cksum | tr ' ' '-')
sed "s/const VER='dev'/const VER='$v'/" index.html > dist/index.html
grep -q "const VER='$v'" dist/index.html
echo "$v" > dist/version.txt
echo '{"version":1,"include":["/api/*"],"exclude":[]}' > dist/_routes.json
