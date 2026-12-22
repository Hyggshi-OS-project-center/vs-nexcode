#!/usr/bin/env bash
# Build NexCode from ./vscode (already fetched + prepared).
# Usage: scripts/build.sh [platform] [arch]   e.g. linux x64 | win32 x64 | darwin arm64
# Output: ./dist/
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLATFORM="${1:-$(node -p 'process.platform')}"
ARCH="${2:-$(node -p 'process.arch')}"
VS="$ROOT/vscode"
[[ -f "$VS/.nexcode-prepared" ]] || { echo "run scripts/get_upstream.sh and scripts/prepare.sh first"; exit 1; }

export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=8192}"
export npm_config_arch="$ARCH"
export VSCODE_ARCH="$ARCH"
export ELECTRON_SKIP_BINARY_DOWNLOAD="${ELECTRON_SKIP_BINARY_DOWNLOAD:-}"

cd "$VS"
echo "==> pnpm install"
pnpm install --frozen-lockfile

echo "==> gulp vscode-${PLATFORM}-${ARCH}-min"
pnpm run gulp "vscode-${PLATFORM}-${ARCH}-min"

# gulp writes the packaged app next to the vscode/ folder
SRC="$ROOT/VSCode-${PLATFORM}-${ARCH}"
[[ -d "$SRC" ]] || { echo "expected build output not found: $SRC"; exit 1; }

echo "==> extension có sẵn"
EXT_DIR="$(find "$SRC" -type d -ipath '*/resources/app/extensions' -print -quit)"
[[ -n "$EXT_DIR" ]] || { echo "extensions directory not found in $SRC"; exit 1; }
cp -R "$ROOT"/builtin/* "$EXT_DIR/"
rm -rf "$EXT_DIR/copilot"
find "$SRC" -type d -name copilot-shim -prune -exec rm -rf {} +

mkdir -p "$ROOT/dist"
NAME="NexCode-${PLATFORM}-${ARCH}-$(tr -d '[:space:]' < "$ROOT/UPSTREAM_VERSION")"
case "$PLATFORM" in
  win32)  (cd "$SRC" && 7z a -tzip -bso0 -bsp0 "$ROOT/dist/${NAME}.zip" .) ;;  # Git Bash trên Windows không có zip
  darwin) (cd "$ROOT" && zip -qry "$ROOT/dist/${NAME}.zip" "VSCode-${PLATFORM}-${ARCH}") ;;
  *)      tar -C "$SRC" -czf "$ROOT/dist/${NAME}.tar.gz" . ;;
esac

if [[ "$PLATFORM" == "linux" ]]; then
  echo "==> deb / rpm (best effort)"
  (cd "$VS" && pnpm run gulp "vscode-linux-${ARCH}-prepare-deb" "vscode-linux-${ARCH}-build-deb" \
     && cp -v .build/linux/deb/*/deb/*.deb "$ROOT/dist/" ) || echo "deb build skipped"
  (cd "$VS" && pnpm run gulp "vscode-linux-${ARCH}-prepare-rpm" "vscode-linux-${ARCH}-build-rpm" \
     && find .build/linux/rpm -name '*.rpm' -exec cp -v {} "$ROOT/dist/" \;) || echo "rpm build skipped"
fi
if [[ "$PLATFORM" == "win32" ]]; then
  echo "==> installer (.exe, cài cho từng người dùng)"
  (cd "$VS" && pnpm run gulp "vscode-win32-${ARCH}-inno-updater" \
     && pnpm run gulp "vscode-win32-${ARCH}-user-setup")
  cp -v "$VS/.build/win32-${ARCH}/user-setup/VSCodeSetup.exe" "$ROOT/dist/${NAME}-setup.exe"
fi

echo "Done. Artifacts in dist/"
