#!/usr/bin/env python3
"""Put the NexCode logo on the Windows file icons and installer images. Needs Pillow.
Usage: python3 -I scripts/lib/make_win32_icons.py <vscode dir>
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "branding" / "win32"
SRC = Path(sys.argv[1]) / "resources" / "win32"

logo = Image.open(ROOT / "branding" / "code.png").convert("RGBA")
logo = logo.crop(logo.getchannel("A").point(lambda a: 255 if a > 200 else 0).getbbox())


def scaled(size: int) -> Image.Image:
    return logo.resize((size, size), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
for path in sorted(SRC.glob("*.ico")):
    if path.name == "code.ico":
        continue
    if path.name == "sessions.ico":
        image = scaled(256)
    else:
        image = Image.open(path).convert("RGBA")  # largest frame
        assert image.size == (256, 256), path.name
        # Erase the old badge with the paper colour from the left margin, row by row.
        for y in range(188, 241):
            paper = image.getpixel((44, y))
            for x in range(153, 214):
                image.putpixel((x, y), paper)
        image.alpha_composite(scaled(64), (151, 182))
    image.save(OUT / path.name, sizes=[(s, s) for s in (16, 20, 24, 32, 40, 48, 64, 256)])

for path in sorted(SRC.glob("inno-*.bmp")):
    width, height = Image.open(path).size
    side = int(min(width, height) * 0.8)
    canvas = Image.new("RGBA", (width, height), "white")
    canvas.alpha_composite(scaled(side), ((width - side) // 2, (height - side) // 2))
    canvas.convert("RGB").save(OUT / path.name)

print("win32 assets written to", OUT)
