"""Build the press kit zip: logo, icon, title screen, screenshots (native and x4) and a fact sheet.
usage: python tools/build_presskit.py <game repo>"""
import io
import json
import sys
import zipfile
from pathlib import Path

from PIL import Image

REPO = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "site/public/img"
OUT = ROOT / "site/public/presskit/drizzy-quest-presskit.zip"
OUT.parent.mkdir(parents=True, exist_ok=True)


def png(im: Image.Image) -> bytes:
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    return b.getvalue()


def x(im: Image.Image, k: int) -> Image.Image:
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


fact = (ROOT / "tools/factsheet.md").read_text(encoding="utf-8")
picks = json.loads((ROOT / "tools/shot_picks.json").read_text(encoding="utf-8"))
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    # fixed timestamps so the zip only changes when its contents do
    def add(name: str, data: bytes):
        z.writestr(zipfile.ZipInfo(f"drizzy-quest-presskit/{name}", date_time=(2026, 1, 1, 0, 0, 0)), data)

    add("factsheet.md", fact.encode("utf-8"))
    logo = Image.open(REPO / "game/assets/ui/logo.png").convert("RGBA")
    for k in (1, 4, 8):
        add(f"logo/logo-x{k}.png", png(x(logo, k)))
    icon = Image.open(REPO / "game/assets/ui/icon.png").convert("RGBA")
    add("logo/icon-64.png", png(icon))
    add("logo/icon-512.png", png(x(icon, 8)))
    title = Image.open(REPO / "game/assets/backdrops/title.png").convert("RGB")
    add("screenshots/00-title-1280x720.png", png(x(title, 4)))
    for i, p in enumerate(picks, 1):
        im = Image.open(IMG / f"shot-{p['id']}.png").convert("RGB")
        add(f"screenshots/{i:02d}-{p['id']}-320x180.png", png(im))
        add(f"screenshots/{i:02d}-{p['id']}-1280x720.png", png(x(im, 4)))
print(OUT, OUT.stat().st_size, "bytes")
