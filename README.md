# vs-nexcode

NexCode IDE, bản fork của VS Code (Code - OSS) do Hyggshi OS Project Center duy trì.

Repo này **không chứa mã nguồn VS Code**. Nó chứa những gì cần để dựng NexCode từ upstream, giống cách VSCodium làm:

| Thành phần | Vai trò |
|---|---|
| `UPSTREAM_VERSION` | Phiên bản VS Code upstream được ghim (hiện là `1.151.1`) |
| `product.nexcode.json` | Tên, ID, protocol, Open VSX; khoá `__remove__` liệt kê các khoá Microsoft bị xoá khỏi `product.json` |
| `patches/` | Patch áp lên mã nguồn upstream (`0001-disable-telemetry.patch`: tắt hẳn telemetry) |
| `branding/` | Logo và icon (SVG, PNG, ICO, ICNS); sinh lại bằng `scripts/lib/make_icons.py` |
| `scripts/` | `get_upstream.sh`, `prepare.sh`, `build.sh` |
| `.github/workflows/build.yml` | Build Linux x64, Windows x64, macOS arm64 trên GitHub Actions |

## Khác biệt so với Code - OSS

- Thương hiệu NexCode: tên, mã ứng dụng, thư mục dữ liệu `~/.nexcode`, protocol `nexcode://`.
- Telemetry tắt vĩnh viễn: `supportsTelemetry()` luôn trả về `false`, mặc định `telemetry.telemetryLevel = off`, `telemetry.feedback.enabled = false`.
- Kho extension là Open VSX, không dùng Visual Studio Marketplace.
- Xoá khỏi `product.json`: `defaultChatAgent`, `voiceWsUrl`, `webviewContentExternalBaseUrlTemplate` (CDN của Microsoft), `trustedExtensionAuthAccess`, `builtInExtensionsEnabledWithAutoUpdates`, `agentsTelemetryAppName`.

## Build

Cần Node đúng với `vscode/.nvmrc`, pnpm, Python 3, git, và khoảng 8 GB RAM trống trở lên. Một lần build đầy đủ mất vài chục phút đến vài giờ.

Linux cần thêm: `libkrb5-dev libx11-dev libxkbfile-dev libsecret-1-dev libxss1 libgtk-3-dev libnss3 libasound2-dev pkg-config fakeroot rpm dpkg-dev zip`.

```bash
./scripts/get_upstream.sh          # clone microsoft/vscode đúng tag vào ./vscode
./scripts/prepare.sh               # gộp product.json, áp patch, thay icon
./scripts/build.sh linux x64       # hoặc: win32 x64 | darwin arm64
```

Kết quả nằm trong `dist/` (`.tar.gz` hoặc `.zip`; Linux có thêm `.deb`/`.rpm` nếu build được).

Trên GitHub: vào tab Actions, chạy **Build NexCode** (có thể nhập phiên bản upstream khác). Đẩy tag `v*` để tự tạo Release.

## Nâng cấp lên bản VS Code mới

1. Sửa `UPSTREAM_VERSION`.
2. `rm -rf vscode && ./scripts/get_upstream.sh && ./scripts/prepare.sh`.
3. Nếu `git apply` báo lỗi, sửa lại patch trong `patches/` cho khớp mã mới.

## Thêm patch

```bash
cd vscode
# sửa file...
git diff > ../patches/0002-ten-patch.patch
```

## Việc còn lại

- Logo hiện tại là bản tạm (chữ N trên nền gradient). Thay `branding/nexcode.svg`, chỉnh `scripts/lib/make_icons.py` nếu cần, rồi chạy lại để sinh icon.
- Ảnh trong trình cài đặt Windows (`resources/win32/inno-*.bmp`) vẫn là của upstream.
- Extension Copilot Chat nằm sẵn trong mã nguồn upstream (`extensions/copilot`). Việc xoá `defaultChatAgent` ẩn phần tích hợp, nhưng cần kiểm tra trên bản build thật xem có còn gói extension này không.
- Chưa ký mã (Windows/macOS) và chưa có kênh cập nhật tự động.

## License

MIT. Mã nguồn VS Code upstream thuộc Microsoft, cũng theo giấy phép MIT.
