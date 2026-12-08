"""Cut the landscape gameplay trailer from frames recorded with Godot's movie maker.

  godot --path game --write-movie <cap>/f.png --fixed-fps 30 res://tests/promo_capture.tscn > <cap>/log.txt
  python tools/make_trailer.py <cap>

Frames are 1280x720 (the game at x4). Each is reduced to the native 320x180 (exact, nearest) and
re-scaled x6 to 1920x1080, so the page can show it at 320, 640 or 960 px wide without blurring.
Writes site/public/media/trailer.mp4, trailer-poster.png and trailer.en.vtt. No audio track.
"""
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
from PIL import Image

CAP = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site/public/media"
OUT.mkdir(parents=True, exist_ok=True)
FPS = 30
FF = imageio_ffmpeg.get_ffmpeg_exe()
MARKS = {a: int(b) for a, b in re.findall(r"MARK (\S+) (\d+)", (CAP / "log.txt").read_text(errors="ignore"))}

# (mark, start offset s, length s, caption). Chapter 12 is left out: its outfit is the page's "???".
CLIPS = [
    ("title", 0.4, 2.6, "Drizzy Quest: The 6 God Chronicles"),
    ("walk_1", 0.0, 3.0, "Chapter 1: Weston Road, Toronto, 2008"),
    ("mg_first_session", 1.0, 4.0, "Studio Session: record your first track"),
    ("walk_2", 0.0, 2.5, "Chapter 2: on tour in Houston, 2009"),
    ("mg_houston_live", 2.0, 4.0, "Crowd Control: call and response with the crowd"),
    ("walk_3", 0.0, 2.5, "Chapter 3: Midtown New York, 2010"),
    ("walk_4", 0.0, 2.5, "Chapter 4: Yorkville, Toronto, 2011"),
    ("walk_5", 0.0, 2.5, "Chapter 5: Queen West in the snow, 2013"),
    ("walk_6", 0.0, 2.5, "Chapter 6: the light-box video set, 2015"),
    ("walk_7", 0.0, 2.5, "Chapter 7: Harbourfront in winter, 2016"),
    ("walk_8", 0.0, 2.5, "Chapter 8: the Las Vegas Strip, 2017"),
    ("walk_9", 0.0, 2.5, "Chapter 9: Miami, 2018"),
    ("walk_10", 0.0, 2.5, "Chapter 10: a quiet Toronto street, 2020"),
    ("walk_11", 0.0, 2.5, "Chapter 11: a house set on tour, 2023"),
    ("title", 0.4, 2.5, "Twelve chapters. Free on Windows."),
]


def frame_path(i: int) -> Path:
    return CAP / f"f{i:08d}.png"


def native(i: int) -> Image.Image:
    im = Image.open(frame_path(i)).convert("RGB")
    k = im.width // 320
    return im.resize((320, 180), Image.NEAREST) if k > 1 else im


def ts(sec: float) -> str:
    h, rem = divmod(sec, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


ff = subprocess.Popen(
    [FF, "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", str(FPS), "-i", "-",
     "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "animation", "-pix_fmt", "yuv420p",
     "-movflags", "+faststart", "-an", str(OUT / "trailer.mp4")],
    stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

cues, t, poster = [], 0.0, None
for mark, off, length, caption in CLIPS:
    if mark not in MARKS:
        print("missing mark", mark)
        continue
    start = MARKS[mark] + int(off * FPS)
    n = int(length * FPS)
    for i in range(start, start + n):
        if not frame_path(i).exists():
            break
        im = native(i)
        if poster is None and mark == "walk_1" and i == start + n // 2:
            poster = im
        ff.stdin.write(im.resize((1920, 1080), Image.NEAREST).tobytes())
    cues.append((t, t + length, caption))
    t += length
ff.stdin.close()
ff.wait()

(poster or native(MARKS["title"] + 30)).save(OUT / "trailer-poster.png", optimize=True)
vtt = ["WEBVTT", ""]
for i, (a, b, c) in enumerate(cues, 1):
    vtt += [str(i), f"{ts(a)} --> {ts(b)}", c, ""]
(OUT / "trailer.en.vtt").write_text("\n".join(vtt), encoding="utf-8")
print(f"{t:.1f} s, {(OUT / 'trailer.mp4').stat().st_size / 1e6:.1f} MB")
