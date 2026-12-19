#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
device="${2:-}"
case "$device" in *[!a-f0-9]*) exit 1;; esac
[ "${#device}" = 64 ] || { echo "Expected browser's public 64-character device ID"; exit 1; }
case "$1" in
 approve) sql="INSERT OR IGNORE INTO admins(device) VALUES ('$device')";;
 revoke) sql="DELETE FROM admins WHERE device='$device'";;
 *) echo 'Use approve or revoke'; exit 1;;
esac
"${WRANGLER:-wrangler}" d1 execute slime-giants-gifts --remote --command "$sql"
