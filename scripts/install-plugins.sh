#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"

PAPERCLIP_HOST="${PAPERCLIP_HOST:-http://100.75.225.80:3100}"
COOKIE="${PAPERCLIP_COOKIE:-}"

if [ -z "$COOKIE" ]; then
  echo "Set PAPERCLIP_COOKIE to your paperclip-default.session_token value"
  echo "Found in browser DevTools → Application → Cookies"
  exit 1
fi

install_plugin() {
  local pkg_path="$1"
  local name="$2"
  echo "Installing $name..."
  curl -s -X POST "$PAPERCLIP_HOST/api/plugins/install" \
    -H "Content-Type: application/json" \
    -H "Referer: $PAPERCLIP_HOST/settings/instance/plugins" \
    -H "Origin: $PAPERCLIP_HOST" \
    -b "paperclip-default.session_token=$COOKIE" \
    -d "{\"packageName\":\"$pkg_path\",\"isLocalPath\":true}"
  echo ""
}

# Build plugins first
echo "=== Building plugins ==="
cd "$REPO_DIR/packages/slack-plugin"
npm install && npm run build

cd "$REPO_DIR/packages/linear-plugin"
npm install && npm run build

cd "$REPO_DIR"

echo ""
echo "=== Installing plugins ==="
install_plugin "$REPO_DIR/packages/slack-plugin" "Slack Chat OS"
install_plugin "$REPO_DIR/packages/linear-plugin" "Linear"

echo "=== Done ==="
echo "Restart Paperclip: sudo systemctl restart paperclip"
