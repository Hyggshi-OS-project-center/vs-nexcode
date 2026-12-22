# vs-nexcode

VSNexCode IDE, a fork of VS Code (Code - OSS) maintained by Hyggshi OS Project Center.

This repository **does not contain the VS Code source**. It holds what is needed to build VSNexCode from upstream, the way VSCodium does:

| Component | Role |
|---|---|
| `UPSTREAM_VERSION` | Pinned upstream VS Code version |
| `product.nexcode.json` | Names, IDs, protocol, Open VSX; `__remove__` lists the Microsoft keys dropped from `product.json` |
| `patches/` | Patches applied to the upstream source |
| `scripts/` | `get_upstream.sh`, `prepare.sh`, `build.sh` and helpers in `lib/` |
| `branding/` | Logo and icons, generated from `logo-source.png` |
| `builtin/` | Extensions shipped with the IDE |
| `.github/workflows/build.yml` | Linux x64, Windows x64 and macOS arm64 builds on GitHub Actions |

## Differences from Code - OSS

- VSNexCode branding; data folder `~/.nexcode`, protocol `nexcode://`.
- Telemetry is permanently disabled.
- Extensions come from Open VSX. Signature verification is off by default.
- Copilot packages are not shipped and the built-in chat UI is hidden. `defaultChatAgent` stays in `product.json` because VS Code reads it directly; removing it gives a blank window.
- Hyggshi File Icons is built in and is the default icon theme.

## Build

Requires the Node version in `vscode/.nvmrc`, pnpm, Python 3, git and plenty of RAM.

Linux also needs: `libkrb5-dev libx11-dev libxkbfile-dev libsecret-1-dev libxss1 libgtk-3-dev libnss3 libasound2-dev pkg-config fakeroot rpm dpkg-dev zip`.

```bash
./scripts/get_upstream.sh          # clone microsoft/vscode at the pinned tag into ./vscode
./scripts/prepare.sh               # merge product.json, apply patches and branding
./scripts/build.sh linux x64       # or: win32 x64 | darwin arm64
```

Output goes to `dist/` (`.tar.gz` or `.zip`; Linux adds `.deb`/`.rpm`, Windows adds a setup `.exe`).

On GitHub, run **Build VSNexCode** from the Actions tab. Push a `v*` tag to create a release.

## Upgrading VS Code

1. Edit `UPSTREAM_VERSION`.
2. `rm -rf vscode && ./scripts/get_upstream.sh && ./scripts/prepare.sh`.
3. If a patch or script fails, update it to match the new source.

## Remaining work

- macOS file type icons are still the upstream ones.
- No code signing and no automatic updates.
- The Linux `.tar.gz` needs `--no-sandbox`, or `sudo chown root chrome-sandbox && sudo chmod 4755 chrome-sandbox`.

## License

MIT. The upstream VS Code source belongs to Microsoft and is also MIT licensed.
