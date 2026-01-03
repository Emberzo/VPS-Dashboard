#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/home/ubuntu/dashboard"
DEST_BASE="/opt/vps-dashboard"
RELEASES_DIR="$DEST_BASE/releases"
TS="$(date +%Y%m%d-%H%M%S)"
NEW_RELEASE="$RELEASES_DIR/$TS"

cd "$APP_DIR"

echo "[deploy] Building…"
npm run build

echo "[deploy] Creating release dir: $NEW_RELEASE"
sudo mkdir -p "$NEW_RELEASE"

echo "[deploy] Rotating previous -> current"
if sudo test -L "$DEST_BASE/current"; then
  sudo ln -sfn "$(sudo readlink -f "$DEST_BASE/current")" "$DEST_BASE/previous"
fi

echo "[deploy] Syncing standalone output"
sudo rsync -a --delete .next/standalone/ "$NEW_RELEASE/"
sudo mkdir -p "$NEW_RELEASE/.next"
sudo rsync -a --delete .next/static/ "$NEW_RELEASE/.next/static/"
sudo rsync -a --delete public/ "$NEW_RELEASE/public/"
sudo rsync -a --delete config/ "$NEW_RELEASE/config/"
sudo chown -R dashboard:dashboard "$NEW_RELEASE"

echo "[deploy] Activating release"
sudo ln -sfn "$NEW_RELEASE" "$DEST_BASE/current"

echo "[deploy] Restarting service"
sudo systemctl restart vps-dashboard.service
sudo systemctl status vps-dashboard.service --no-pager -l | sed -n '1,80p'

echo "[deploy] Done."

