#!/usr/bin/env python3
"""Generate NexCode icon assets into branding/. Needs Pillow. Re-run after editing the logo.
Usage: python3 -I scripts/lib/make_icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "branding"
S = 4096  # supersample size


def logo(size: int) -> Image.Image:
    big = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    # diagonal gradient #1b2a6b -> #7c3aed
    grad = Image.new("RGBA", (S, S))
    px = grad.load()
    c0, c1 = (0x1B, 0x2A, 0x6B), (0x7C, 0x3A, 0xED)
    for y in range(S):
        for x in range(0, S):
            t = (x + y) / (2 * S - 2)
            px[x, y] = tuple(round(c0[i] + (c1[i] - c0[i]) * t) for i in range(3)) + (255,)
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 224 / 1024), fill=255)
    big.paste(grad, (0, 0), mask)
    k = S / 1024
    pts = [(296, 760), (296, 264), (392, 264), (632, 594), (632, 264), (728, 264),
           (728, 760), (632, 760), (392, 430), (392, 760)]
    ImageDraw.Draw(big).polygon([(x * k, y * k) for x, y in pts], fill=(255, 255, 255, 255))
    return big.resize((size, size), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    (OUT / "server").mkdir(exist_ok=True)
    (OUT / "win32").mkdir(exist_ok=True)
    full = logo(1024)
    full.save(OUT / "code.png")                        # resources/linux/code.png
    logo(192).save(OUT / "server" / "code-192.png")
    logo(512).save(OUT / "server" / "code-512.png")
    sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
    full.save(OUT / "code.ico", sizes=sizes)           # resources/win32/code.ico
    full.save(OUT / "server" / "favicon.ico", sizes=sizes[:5])
    logo(150).save(OUT / "win32" / "code_150x150.png")
    logo(70).save(OUT / "win32" / "code_70x70.png")
    full.save(OUT / "code.icns")                       # resources/darwin/code.icns
    print("icons written to", OUT)


if __name__ == "__main__":
    main()
