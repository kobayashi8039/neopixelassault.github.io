#!/usr/bin/env python3
"""Round 25: generate the PWA app icons from the game's real sprite data.

The ship is the FALCON stealth-dart map (`dart` in sprites2.js), drawn
with the game's own palette over the game's dark space background
(#0a1030 -> #05070f, matching styles.css), with the AEGIS ring motif
behind it. Everything is drawn with hard-edged rectangles and a seeded
star field, then scaled with NEAREST only, so the pixels stay crisp.

Run from the repo root:  python3 tools/make-pwa-icons.py
Outputs: icons/icon-192.png, icons/icon-512.png,
         icons/icon-maskable-512.png, icons/apple-touch-icon.png
"""
import json
import random
import re
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SPRITES = ROOT / "sprites2.js"
OUT = ROOT / "icons"

TOP = (10, 16, 48)      # #0a1030
BOTTOM = (5, 7, 15)     # #05070f (--bg-deep)
RING = (46, 230, 255)   # cyan, matches palette "C"/accent
RING2 = (167, 139, 250)  # violet


def load_dart():
    src = SPRITES.read_text(encoding="utf-8")
    m = re.search(r'"dart":\s*\{\s*"pal":\s*(\{[^}]+\}),\s*"map":\s*\[(.*?)\]', src, re.S)
    pal = json.loads(m.group(1))
    # The sprite entry carries shading metadata after the map; keep only
    # the leading run of strings made purely of palette keys / dots.
    rows = []
    for s in re.findall(r'"([^"]*)"', m.group(2)):
        if s and set(s) <= set(pal) | {"."}:
            rows.append(s)
        elif rows:
            break
    return pal, rows


def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def render(size, cell, seed=8039):
    pal, rows = load_dart()
    img = Image.new("RGB", (size, size))
    px = img.load()
    for y in range(size):
        t = y / max(1, size - 1)
        for x in range(size):
            px[x, y] = tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3))
    d = ImageDraw.Draw(img, "RGBA")
    # Star field (deterministic), drawn before the ring/ship.
    rng = random.Random(seed)
    for _ in range(size // 4):
        x, y = rng.randrange(size), rng.randrange(size)
        r = 1 if rng.random() < 0.85 else 2
        c = (230, 244, 255) if rng.random() < 0.7 else (111, 243, 255)
        d.ellipse([x - r, y - r, x + r, y + r], fill=c + (170,))
    # AEGIS ring motif behind the ship.
    cx = cy = size / 2
    rad = size * 0.40
    w = max(2, round(size * 0.022))
    d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=RING + (110,), width=w)
    rad2 = size * 0.435
    d.ellipse([cx - rad2, cy - rad2, cx + rad2, cy + rad2], outline=RING2 + (70,), width=max(1, w // 2))
    # The dart itself, hard-edged cells, centered.
    ship_w = cell * len(rows[0])
    ship_h = cell * len(rows)
    ox = (size - ship_w) // 2
    oy = (size - ship_h) // 2
    for ri, row in enumerate(rows):
        for ci, ch in enumerate(row):
            if ch == ".":
                continue
            d.rectangle(
                [ox + ci * cell, oy + ri * cell, ox + (ci + 1) * cell - 1, oy + (ri + 1) * cell - 1],
                fill=hex_rgb(pal[ch]),
            )
    return img


def main():
    OUT.mkdir(exist_ok=True)
    jobs = [
        ("icon-512.png", 512, 14),          # ship 308x280 (~60% of canvas)
        ("icon-192.png", 192, 5),           # ship 110x100
        ("icon-maskable-512.png", 512, 12),  # ship 264x240, inside the 80% safe zone
        ("apple-touch-icon.png", 180, 5),   # ship 110x100
    ]
    for name, size, cell in jobs:
        render(size, cell).save(OUT / name)
        print("wrote", OUT / name)


if __name__ == "__main__":
    main()
