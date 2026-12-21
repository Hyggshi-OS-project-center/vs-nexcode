#!/usr/bin/env bash
# Fetch upstream VS Code (Code - OSS) at the version pinned in UPSTREAM_VERSION into ./vscode
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

VERSION="${UPSTREAM_VERSION:-$(tr -d '[:space:]' < UPSTREAM_VERSION)}"
DEST="$ROOT/vscode"

if [[ -d "$DEST/.git" ]]; then
  echo "vscode/ already exists; remove it first for a clean checkout (rm -rf vscode)"
  exit 0
fi

echo "Cloning microsoft/vscode @ ${VERSION} ..."
# Force LF so patches apply identically on Windows runners (core.autocrlf=true by default there)
git clone --depth 1 --branch "$VERSION" -c core.autocrlf=false -c core.eol=lf https://github.com/microsoft/vscode "$DEST"
git -C "$DEST" config user.email "build@nexcode.local"
git -C "$DEST" config user.name "NexCode build"
