#!/usr/bin/env python3
"""Build the DarkLup logo files in public/logos/ from the real mark and Geist.

The spiral comes from components/logo.tsx, so the files cannot drift from the
site. The wordmark is Geist SemiBold turned into outlines, so the SVGs look the
same with no font installed.

Run:  pip install fonttools brotli && python3 scripts/build-logos.py
"""
import re
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/logos"
FONT = ROOT / "node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf"
WORDMARK, FONT_SIZE, TRACKING = "DarkLup", 24, -0.6
MARK, GAP = 32, 10

logo_source = (ROOT / "components/logo.tsx").read_text()
SPIRAL = re.search(r'SPIRAL_PATH = "([^"]+)"', logo_source).group(1)
STROKE = re.search(r"SPIRAL_STROKE = ([\d.]+)", logo_source).group(1)


def wordmark_path(x):
    font = TTFont(FONT)
    glyphs, cmap, scale = font.getGlyphSet(), font.getBestCmap(), FONT_SIZE / font["head"].unitsPerEm
    baseline = MARK / 2 + font["OS/2"].sCapHeight * scale / 2
    pen = SVGPathPen(glyphs, ntos=lambda n: f"{n:.2f}".rstrip("0").rstrip("."))
    for char in WORDMARK:
        glyph = glyphs[cmap[ord(char)]]
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
        x += glyph.width * scale + TRACKING
    return pen.getCommands(), round(x - TRACKING, 2)


def mark(color, tile=True):
    box = (
        f'<rect x="1" y="1" width="30" height="30" rx="8" fill="{color}" fill-opacity=".15" '
        f'stroke="{color}" stroke-opacity=".3" stroke-width="1.5"/>'
        if tile
        else ""
    )
    # With no tile around it, the spiral is scaled up to match the height of the letters.
    grow = "" if tile else ' transform="translate(-8 -8) scale(1.5)"'
    return (
        f'{box}<path{grow} d="{SPIRAL}" fill="none" stroke="{color}" stroke-width="{STROKE}" '
        'stroke-linecap="round" stroke-linejoin="round"/>'
    )


def write(name, width, body):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {MARK}" role="img" aria-label="DarkLup">{body}</svg>\n'
    (OUT / name).write_text(svg)
    print(f"public/logos/{name}  {width} x {MARK}")


word, width = wordmark_path(MARK + GAP)
write("logo-on-dark.svg", width, mark("#45a3ff") + f'<path d="{word}" fill="#fff"/>')
write("logo-on-light.svg", width, mark("#0a58b3") + f'<path d="{word}" fill="#0b0b0b"/>')
write("logo-mark.svg", MARK, mark("#45a3ff"))
write("logo-one-color.svg", width, mark("#0b0b0b", tile=False) + f'<path d="{word}" fill="#0b0b0b"/>')
