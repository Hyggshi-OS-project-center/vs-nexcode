#!/usr/bin/env bash
# Apply NexCode branding, product.json overrides and patches to ./vscode
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
VS="$ROOT/vscode"
[[ -d "$VS/.git" ]] || { echo "vscode/ not found, run scripts/get_upstream.sh first"; exit 1; }

# Marker so prepare is not applied twice on the same checkout.
if [[ -f "$VS/.nexcode-prepared" ]]; then
  echo "vscode/ already prepared (delete vscode/ to start over)"
  exit 0
fi

echo "==> product.json"
python3 -I scripts/lib/merge_product.py "$VS/product.json" product.nexcode.json

echo "==> patches"
shopt -s nullglob
for p in patches/*.patch; do
  echo "   applying $p"
  git -C "$VS" apply --ignore-whitespace --whitespace=nowarn "$ROOT/$p"
done

echo "==> branding"
B="$ROOT/branding"
cp "$B/code.png"                "$VS/resources/linux/code.png"
cp "$B/code.ico"                "$VS/resources/win32/code.ico"
cp "$B/code.icns"               "$VS/resources/darwin/code.icns"
cp "$B/win32/code_150x150.png"  "$VS/resources/win32/code_150x150.png"
cp "$B/win32/code_70x70.png"    "$VS/resources/win32/code_70x70.png"
cp "$B/server/code-192.png"     "$VS/resources/server/code-192.png"
cp "$B/server/code-512.png"     "$VS/resources/server/code-512.png"
cp "$B/server/favicon.ico"      "$VS/resources/server/favicon.ico"
cp "$B/nexcode.svg"             "$VS/src/vs/workbench/browser/media/code-icon.svg"

cp "$B"/letterpress-*.svg "$VS/src/vs/workbench/browser/parts/editor/media/"
cp "$B"/win32/*.ico "$B"/win32/*.bmp "$VS/resources/win32/"

echo "==> text"
python3 -I scripts/lib/rebrand_text.py "$VS"

echo "==> remove Copilot"
python3 -I scripts/lib/remove_copilot.py "$VS"

echo "==> Open VSX signatures"
python3 -I scripts/lib/disable_signature_check.py "$VS"

touch "$VS/.nexcode-prepared"
echo "Prepare done."
