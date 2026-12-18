"""Render the home page demo clips (public/videos/) from the REAL app screenshots.

    python3 tools/demo-videos/render.py . public/videos [clip-number ...]

Writes demo-N.mp4 (1080x1920, H.264, no audio, faststart) + poster-N.webp (the
first frame) per clip. Never feed it invented UI: only screenshots captured from
the app (screenshoots/, public/screenshots/). Needs Pillow and an ffmpeg with
libx264: $FFMPEG, else `ffmpeg` on PATH (on the spark: `uv pip install
imageio-ffmpeg pillow` in a venv and point $FFMPEG at its binary). CRF=29 for
clip 1 and the default 28 for 2 and 3 keep each file under ~1.5 MB.
When Pro screenshots arrive (#14), a budget-overview shot can join clip 2.
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = Path(sys.argv[1])
OUT = Path(sys.argv[2])
ONLY = [int(a) for a in sys.argv[3:]]
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"

W, H, FPS = 1080, 1920, 30
CREAM = (251, 247, 239)
CREAM2 = (241, 231, 214)
PLUM = (36, 28, 44)
ROSE = (192, 48, 79)

SS = REPO / "screenshoots"
PS = REPO / "public" / "screenshots"
FONTS = REPO / "public" / "fonts"

# Phone geometry at scale 1.0
PHONE_W = 740
BEZEL = 22
SCREEN_ASPECT = 2622 / 1206
PHONE_BUILD_W = 1400  # build the phone at this width, scale down per frame
CAPTION_TOP = 150
PHONE_CENTER_Y = 1215  # where the focus point of the screen sits

# Clips: shots of (screenshot, duration s, eyebrow, headline, (scale0, focus0), (scale1, focus1))
# focus = fraction of screenshot height placed at PHONE_CENTER_Y.
CLIPS = {
    1: [
        (SS / "iPhone 16 Pro-01_ProjectsList.png", 3.6, "Event Stories", "All your events,\none place", (1.0, 0.42), (1.12, 0.34)),
        (SS / "iPhone 16 Pro-03_CreateEvent.png", 4.0, "Step 1", "Create your event", (1.08, 0.36), (1.2, 0.56)),
        (SS / "iPhone 16 Pro-06_GuestList.png", 4.6, "Step 2", "Track RSVPs", (1.3, 0.24), (1.12, 0.52)),
    ],
    2: [
        (SS / "iPhone 16 Pro-01_ProjectsList.png", 4.2, "Budget", "Every event's budget\nat a glance", (1.0, 0.45), (1.25, 0.78)),
        (SS / "iPhone 16 Pro-08_ExpensesList.png", 4.4, "Expenses", "Log every expense", (1.32, 0.40), (1.32, 0.56)),
        (SS / "iPhone 16 Pro-08_ExpensesList.png", 3.8, "Shopping lists", "Price the\nshopping list", (1.3, 0.26), (1.12, 0.34)),
    ],
    3: [
        (SS / "iPhone 16 Pro-07_ScheduleList.png", 6.0, "Day plan", "Plan the day", (1.18, 0.30), (1.18, 0.74)),
        (PS / "seating-plan.webp", 6.0, "Seating", "Seat your guests", (1.0, 0.5), (1.18, 0.42)),
    ],
}
XFADE = 0.6  # seconds of crossfade between shots (and back to the start, for the loop)


def font_fraunces(size, weight=600):
    f = ImageFont.truetype(str(FONTS / "Fraunces-var.woff2"), size)
    f.set_variation_by_axes([144, weight])
    return f


EYEBROW_FONT = ImageFont.truetype(str(FONTS / "SpaceMono-700.woff2"), 30)
HEAD_FONT = font_fraunces(92, 600)


def build_background():
    bg = Image.new("RGB", (W, H), CREAM)
    # soft warm glow behind the phone
    glow = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(glow)
    d.ellipse((W * 0.5 - 620, 820, W * 0.5 + 620, 2200), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    bg = Image.composite(Image.new("RGB", (W, H), CREAM2), bg, glow)
    return bg


def build_phone(path):
    """Phone (bezel + screenshot + shadow) as RGBA at PHONE_BUILD_W, plus screen offset."""
    sw = PHONE_BUILD_W - 2 * int(BEZEL * PHONE_BUILD_W / PHONE_W)
    bz = (PHONE_BUILD_W - sw) // 2
    sh = round(sw * SCREEN_ASPECT)
    shot = Image.open(path).convert("RGB").resize((sw, sh), Image.LANCZOS)
    pw, ph = sw + 2 * bz, sh + 2 * bz
    r_screen = int(sw * 0.135)
    pad = 120
    img = Image.new("RGBA", (pw + 2 * pad, ph + 2 * pad), (0, 0, 0, 0))
    # shadow
    sh_mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(sh_mask).rounded_rectangle((pad + 10, pad + 40, pad + pw - 10, pad + ph + 10), r_screen + bz, fill=110)
    sh_mask = sh_mask.filter(ImageFilter.GaussianBlur(50))
    img.paste(Image.new("RGBA", img.size, (60, 30, 50, 255)), (0, 0), sh_mask)
    # body
    body = Image.new("L", img.size, 0)
    ImageDraw.Draw(body).rounded_rectangle((pad, pad, pad + pw, pad + ph), r_screen + bz, fill=255)
    img.paste(Image.new("RGBA", img.size, (24, 20, 28, 255)), (0, 0), body)
    # thin lighter rim
    rim = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(rim).rounded_rectangle((pad + 3, pad + 3, pad + pw - 3, pad + ph - 3), r_screen + bz - 3, outline=(70, 62, 78, 255), width=4)
    img.alpha_composite(rim)
    # screen
    m = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, sw, sh), r_screen, fill=255)
    img.paste(shot, (pad + bz, pad + bz), m)
    return img, pad + bz, sh


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t) if t < 1 else 1.0


def ease_io(t):
    t = max(0.0, min(1.0, t))
    return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


def draw_caption(frame, eyebrow, headline, alpha=1.0, dy=0):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    a = int(255 * alpha)
    eb = " ".join(eyebrow.upper())  # letterspaced
    bw = d.textlength(eb, font=EYEBROW_FONT)
    y = CAPTION_TOP + dy
    d.text(((W - bw) / 2, y), eb, font=EYEBROW_FONT, fill=ROSE + (a,))
    y += 62
    for line in headline.split("\n"):
        lw = d.textlength(line, font=HEAD_FONT)
        d.text(((W - lw) / 2, y), line, font=HEAD_FONT, fill=PLUM + (a,))
        y += 108
    # small rose rule under the headline
    d.rounded_rectangle((W / 2 - 34, y + 14, W / 2 + 34, y + 20), 3, fill=ROSE + (a,))
    frame.alpha_composite(layer)


def caption_band(bg):
    """Cream band at the top so the phone slides under the caption."""
    band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    grad = Image.new("L", (1, H), 0)
    for yy in range(H):
        if yy < 470:
            v = 255
        elif yy < 520:
            v = int(255 * (1 - (yy - 470) / 50))
        else:
            v = 0
        grad.putpixel((0, yy), v)
    grad = grad.resize((W, H))
    band.paste(bg.convert("RGBA"), (0, 0), grad)
    return band


def render_shot_frame(bg_rgba, band, phone, scr_off, scr_h, cap, t, shot):
    _, dur, eyebrow, headline, (s0, f0), (s1, f1) = shot
    u = ease_io(t / dur)
    s = s0 + (s1 - s0) * u
    f = f0 + (f1 - f0) * u
    k = (PHONE_W / PHONE_BUILD_W) * s
    pw, ph = round(phone.width * k), round(phone.height * k)
    ph_img = phone.resize((pw, ph), Image.BILINEAR)
    x = (W - pw) // 2
    y = round(PHONE_CENTER_Y - (scr_off + f * scr_h) * k)
    frame = bg_rgba.copy()
    frame.alpha_composite(ph_img, (x, y)) if 0 <= x and 0 <= y else frame.paste(ph_img, (x, y), ph_img)
    frame.alpha_composite(band)
    return frame


def render_clip(n, shots):
    bg = build_background()
    bg_rgba = bg.convert("RGBA")
    band = caption_band(bg)
    phones = {}
    for s in shots:
        if s[0] not in phones:
            phones[s[0]] = build_phone(s[0])

    def phone_frame(i, t):
        s = shots[i]
        p, off, sh = phones[s[0]]
        return render_shot_frame(bg_rgba, band, p, off, sh, None, t, s)

    total = sum(s[1] for s in shots)
    nframes = round(total * FPS)
    starts = []
    acc = 0.0
    for s in shots:
        starts.append(acc)
        acc += s[1]

    out = OUT / f"demo-{n}.mp4"
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", sys_crf(),
           "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1", "-movflags", "+faststart",
           "-x264-params", "keyint=60", str(out)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    first = None
    for fi in range(nframes):
        tt = fi / FPS
        i = max(k for k in range(len(shots)) if starts[k] <= tt)
        t = tt - starts[i]
        dur = shots[i][1]
        nxt_i = (i + 1) % len(shots)  # after the last shot: back to shot 0 for a seamless loop
        fr = phone_frame(i, t)
        if t > dur - XFADE:
            v = ease((t - (dur - XFADE)) / XFADE)
            fr = Image.blend(fr, phone_frame(nxt_i, 0.0), v)
        # captions never overlap: the old one leaves, then the new one rises in
        out_a = 1.0 - ease((t - (dur - 0.75)) / 0.35)
        in_a = ease((t - (dur - 0.35)) / 0.35)
        if out_a > 0:
            draw_caption(fr, shots[i][2], shots[i][3], out_a, int(-14 * (1 - out_a)))
        elif in_a > 0:
            draw_caption(fr, shots[nxt_i][2], shots[nxt_i][3], in_a, int(18 * (1 - in_a)))
        img = fr.convert("RGB")
        if fi == 0:
            first = img
        try:
            proc.stdin.write(img.tobytes())
        except BrokenPipeError:
            break  # ffmpeg died; its exit code below says so
    try:
        proc.stdin.close()
    except BrokenPipeError:
        pass
    if proc.wait() != 0:
        # A truncated mp4 must not ship (or get a poster): remove it and stop.
        out.unlink(missing_ok=True)
        raise SystemExit(f"{n}: ffmpeg exited with {proc.returncode}; {out.name} removed")
    first.save(OUT / f"poster-{n}.webp", "WEBP", quality=82, method=6)
    print(n, out, out.stat().st_size, "bytes", nframes, "frames")


def sys_crf():
    return os.environ.get("CRF", "28")


OUT.mkdir(parents=True, exist_ok=True)
for n, shots in CLIPS.items():
    if ONLY and n not in ONLY:
        continue
    render_clip(n, shots)
