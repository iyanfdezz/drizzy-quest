"""Convert the game's 1-bit BMFont (SixSans) into a WOFF2 web font.

One font pixel = 100 font units and the em is 900 units (the BMFont `size` is 9), so at
font-size 9px * N each glyph pixel lands on exactly N CSS pixels.

usage: python tools/build_pixel_font.py <game repo> <out.woff2>
"""
import re
import sys
from pathlib import Path

import pathops
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image

PX = 100
EM = 900

repo, out = Path(sys.argv[1]), Path(sys.argv[2])
fnt = repo / "game/assets/fonts/six_sans.fnt"
txt = fnt.read_text(encoding="utf-8")
page = Image.open(fnt.parent / re.search(r'file="([^"]+)"', txt).group(1)).convert("RGBA")
base = int(re.search(r"base=(\d+)", txt).group(1))          # baseline, px from the top of a line
line_h = int(re.search(r"lineHeight=(\d+)", txt).group(1))

glyph_order = [".notdef"]
glyphs, metrics, cmap = {}, {}, {}


def outline(cells):
    """Union of pixel squares -> TrueType glyph (no internal seams)."""
    path = pathops.Path()
    for (x, y) in cells:
        x0, y0 = x * PX, y * PX
        path.moveTo(x0, y0)
        path.lineTo(x0, y0 + PX)
        path.lineTo(x0 + PX, y0 + PX)
        path.lineTo(x0 + PX, y0)
        path.close()
    path.simplify(fix_winding=True)
    pen = TTGlyphPen(None)
    path.draw(pen)
    return pen.glyph()


empty = TTGlyphPen(None)
glyphs[".notdef"] = empty.glyph()
metrics[".notdef"] = (6 * PX, 0)

for m in re.finditer(r"char id=(\d+)\s+x=(\d+)\s+y=(\d+)\s+width=(\d+)\s+height=(\d+)\s+xoffset=(-?\d+)\s+"
                     r"yoffset=(-?\d+)\s+xadvance=(\d+)", txt):
    cid, gx, gy, gw, gh, xo, yo, adv = map(int, m.groups())
    name = f"uni{cid:04X}"
    cells = []
    for py in range(gh):
        for px in range(gw):
            if page.getpixel((gx + px, gy + py))[3] > 127:
                # font y grows upwards; baseline at y=0
                cells.append((xo + px, base - (yo + py) - 1))
    glyphs[name] = outline(cells) if cells else TTGlyphPen(None).glyph()
    lsb = min((c[0] for c in cells), default=0) * PX
    metrics[name] = (adv * PX, lsb)
    cmap[cid] = name
    glyph_order.append(name)

# Arrows for the key caps (the game font has none). 5x7, drawn in the font's style, 6 px advance.
ARROWS = {
    0x2190: [".....", "..#..", ".#...", "#####", ".#...", "..#..", "....."],
    0x2191: ["..#..", ".###.", "#.#.#", "..#..", "..#..", "..#..", "....."],
    0x2192: [".....", "..#..", "...#.", "#####", "...#.", "..#..", "....."],
    0x2193: ["..#..", "..#..", "..#..", "#.#.#", ".###.", "..#..", "....."],
}
for cid, rows in ARROWS.items():
    name = f"uni{cid:04X}"
    top = base - 2   # same top row as the capitals (yoffset 1)
    cells = [(x, top - y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == "#"]
    glyphs[name] = outline(cells)
    metrics[name] = (6 * PX, 0)
    cmap[cid] = name
    glyph_order.append(name)

# Non-breaking space shares the space glyph.
if 32 in cmap:
    cmap[0xA0] = cmap[32]

fb = FontBuilder(EM, isTTF=True)
fb.setupGlyphOrder(glyph_order)
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
asc, desc = base * PX, (line_h - base) * PX
fb.setupHorizontalHeader(ascent=asc, descent=-desc)
fb.setupOS2(sTypoAscender=asc, sTypoDescender=-desc, sTypoLineGap=0, usWinAscent=asc, usWinDescent=desc,
            fsType=0, achVendID="NONE")
fb.setupNameTable({"familyName": "Six Sans", "styleName": "Regular",
                   "copyright": "Drizzy Quest fan game. Original pixel font."})
fb.setupPost()
fb.font.flavor = "woff2"
out.parent.mkdir(parents=True, exist_ok=True)
fb.save(out)
print(f"{out}: {len(cmap)} glyphs")
