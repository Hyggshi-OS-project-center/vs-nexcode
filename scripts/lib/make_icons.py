#!/usr/bin/env python3
"""Generate NexCode icon assets into branding/ from branding/logo-source.png. Needs Pillow.
Usage: python3 -I scripts/lib/make_icons.py
"""
import base64
import io
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parents[2] / "branding"


def load_square() -> Image.Image:
    src = Image.open(OUT / "logo-source.png").convert("RGBA")
    side = max(src.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(src, ((side - src.width) // 2, (side - src.height) // 2))
    return square


def main() -> None:
    (OUT / "server").mkdir(parents=True, exist_ok=True)
    (OUT / "win32").mkdir(exist_ok=True)
    base = load_square()

    def logo(size: int) -> Image.Image:
        return base.resize((size, size), Image.LANCZOS)

    full = logo(1024)
    full.save(OUT / "code.png")
    logo(192).save(OUT / "server" / "code-192.png")
    logo(512).save(OUT / "server" / "code-512.png")
    sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
    full.save(OUT / "code.ico", sizes=sizes)
    full.save(OUT / "server" / "favicon.ico", sizes=sizes[:5])
    logo(150).save(OUT / "win32" / "code_150x150.png")
    logo(70).save(OUT / "win32" / "code_70x70.png")
    full.save(OUT / "code.icns")

    buf = io.BytesIO()
    logo(256).save(buf, "PNG", optimize=True)
    data = base64.b64encode(buf.getvalue()).decode()
    (OUT / "nexcode.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
        f'<image width="256" height="256" href="data:image/png;base64,{data}"/></svg>\n',
        encoding="utf-8",
    )
    # Watermark shown in the empty editor area
    for name, opacity in (("light", 0.2), ("dark", 0.25), ("hcLight", 0.6), ("hcDark", 0.6)):
        (OUT / f"letterpress-{name}.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
            f'<image width="256" height="256" opacity="{opacity}" href="data:image/png;base64,{data}"/></svg>\n',
            encoding="utf-8",
        )
    print("icons written to", OUT)


if __name__ == "__main__":
    main()
