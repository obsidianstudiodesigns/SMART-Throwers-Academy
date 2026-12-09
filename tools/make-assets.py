"""Build the web images, logo and favicon set for the SMART Throwers Academy site.

Sources (kept locally, not committed):
  research/fb/   photos and flyers downloaded from the academy's Facebook page
  research/gen/  photoreal images generated for the site (Figma AI)

Run from the project root:  python tools/make-assets.py
"""
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
FB = ROOT / "research" / "fb"
GEN = ROOT / "research" / "gen"
OUT = ROOT / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

NAVY = (34, 50, 77)


def save_webp(img, name, quality=80):
    img.convert("RGB").save(OUT / f"{name}.webp", "WEBP", quality=quality, method=6)


def fit(img, width):
    if img.width <= width:
        return img
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def ratio_crop(img, ratio, fx=0.5, fy=0.5):
    w, h = img.size
    if w / h > ratio:
        nw = round(h * ratio)
        left = round((w - nw) * fx)
        return img.crop((left, 0, left + nw, h))
    nh = round(w / ratio)
    top = round((h - nh) * fy)
    return img.crop((0, top, w, top + nh))


def fb(n):
    return ImageOps.exif_transpose(Image.open(FB / f"stfb-{n:02d}.jpg")).convert("RGB")


# ---------------------------------------------------------------- logo
def make_logo():
    src = Image.open(FB / "stfb-05.jpg").convert("RGB").crop((95, 130, 775, 430))
    src = src.resize((src.width * 2, src.height * 2), Image.LANCZOS)
    w, h = src.size
    px = src.load()

    def is_bg(p):
        r, g, b = p
        return min(r, g, b) > 196 and max(r, g, b) - min(r, g, b) < 26

    # flood fill the light background from the edges, so the white athletes inside the circles stay
    mask = Image.new("L", (w, h), 255)
    mp = mask.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not is_bg(px[x, y]):
            continue
        mp[x, y] = 0
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # the counters inside A and R are enclosed background: clear any light region in the letter band
    band = round(h * 0.45)
    for y0 in range(band):
        for x0 in range(w):
            i0 = y0 * w + x0
            if seen[i0] or not is_bg(px[x0, y0]):
                continue
            comp = []
            q.append((x0, y0))
            while q:
                x, y = q.popleft()
                i = y * w + x
                if seen[i] or y >= band or not is_bg(px[x, y]):
                    continue
                seen[i] = 1
                comp.append((x, y))
                if x > 0: q.append((x - 1, y))
                if x < w - 1: q.append((x + 1, y))
                if y > 0: q.append((x, y - 1))
                if y < h - 1: q.append((x, y + 1))
            if len(comp) > 12:
                for x, y in comp:
                    mp[x, y] = 0
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    logo = src.copy()
    logo.putalpha(mask)
    bbox = mask.point(lambda v: 255 if v > 40 else 0).getbbox()
    logo = logo.crop(bbox)
    logo.save(OUT / "logo.png", optimize=True)
    fit(logo, 520).save(OUT / "logo-520.png", optimize=True)

    # light variant for dark backgrounds: navy S and black wordmark/outlines become off-white (top band only)
    light = logo.copy()
    lp = light.load()
    lw, lh = light.size
    letters = round(lh * 0.47)
    cut = round(lh * 0.62)  # letters + wordmark; circles below keep their colours
    for y in range(cut):
        for x in range(lw):
            r, g, b, a = lp[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            sat = max(r, g, b) - min(r, g, b)
            navy_like = b > r + 12 and lum < 110 and sat < 80
            dark = lum < 70 and sat < 50
            if navy_like or (dark and y >= letters):
                lp[x, y] = (246, 247, 249, a)
    fit(light, 520).save(OUT / "logo-light-520.png", optimize=True)
    return logo


def make_mark():
    """Square mark for favicons: the five circles from the logo on a navy tile."""
    logo = Image.open(OUT / "logo.png")
    lw, lh = logo.size
    circles = logo.crop((0, round(lh * 0.66), lw, lh))
    return circles


def make_icons(logo):
    # favicon: the "S" letter tile on white, readable at 16px. Use the full SMART word on a white rounded tile for big icons.
    def tile(size, pad_ratio=0.10, bg=(255, 255, 255, 255)):
        im = Image.new("RGBA", (size, size), bg)
        lw, lh = logo.size
        word = logo.crop((0, 0, lw, round(lh * 0.62)))
        inner = size - 2 * round(size * pad_ratio)
        word = fit(word, inner) if word.width > inner else word.resize((inner, round(word.height * inner / word.width)), Image.LANCZOS)
        im.alpha_composite(word, ((size - word.width) // 2, (size - word.height) // 2))
        return im

    def s_tile(size):
        lw, lh = logo.size
        s = logo.crop((0, 0, round(lw * 0.205), round(lh * 0.47)))
        im = Image.new("RGBA", (size, size), (255, 255, 255, 255))
        target = round(size * 0.80)
        scale = target / max(s.size)
        s = s.resize((max(1, round(s.width * scale)), max(1, round(s.height * scale))), Image.LANCZOS)
        im.alpha_composite(s, ((size - s.width) // 2, (size - s.height) // 2))
        return im

    s_tile(16).save(ROOT / "favicon-16.png")
    s_tile(32).save(ROOT / "favicon-32.png")
    s_tile(64).save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    tile(180, 0.08).convert("RGB").save(ROOT / "apple-touch-icon.png")
    tile(192, 0.08).save(ROOT / "icon-192.png")
    tile(512, 0.08).save(ROOT / "icon-512.png")


# ---------------------------------------------------------------- photos
def make_photos():
    hero = Image.open(GEN / "hero-wide.png").convert("RGB")
    save_webp(hero, "hero-1536", 78)
    save_webp(fit(hero, 960), "hero-960", 76)
    hero.save(OUT / "hero-1536.jpg", quality=80, optimize=True, progressive=True)
    tall = Image.open(GEN / "hero-tall.png").convert("RGB")
    save_webp(tall, "hero-tall-864", 76)
    save_webp(fit(Image.open(GEN / "video-analysis.png"), 1100), "video-analysis", 80)

    picks = {
        # name: (photo, ratio, fx, fy, width)
        "shotput-action": (31, 3 / 4, 0.5, 0.6, 900),
        "discus-cage": (40, 3 / 4, 0.5, 0.5, 900),
        "discus-girl": (44, 3 / 4, 0.5, 0.5, 800),
        "coach-session": (41, 4 / 5, 0.5, 0.5, 900),
        "squad": (42, 4 / 3, 0.5, 0.62, 1400),
        "implements": (48, 3 / 4, 0.5, 0.5, 800),
        "medal-gold": (39, 3 / 4, 0.5, 0.4, 700),
        "medal-green": (47, 3 / 4, 0.5, 0.4, 700),
        "medal-boy": (37, 3 / 4, 0.5, 0.4, 700),
        "gauteng": (38, 3 / 4, 0.5, 0.4, 700),
        "smile-braid": (29, 3 / 4, 0.5, 0.3, 700),
        "sisters": (13, 3 / 4, 0.5, 0.3, 700),
        "trophies": (19, 3 / 4, 0.5, 0.5, 700),
        "podium-orange": (33, 4 / 3, 0.5, 0.5, 900),
        "podium-laerskool": (46, 3 / 4, 0.5, 0.5, 700),
        "track-lime": (34, 3 / 4, 0.5, 0.5, 700),
        "rain-coach": (11, 3 / 4, 0.5, 0.45, 700),
        "young-thrower": (16, 3 / 4, 0.5, 0.5, 700),
    }
    for name, (n, ratio, fx, fy, width) in picks.items():
        img = ratio_crop(fb(n), ratio, fx, fy)
        save_webp(fit(img, width), name, 78)


if __name__ == "__main__":
    logo = make_logo()
    make_icons(Image.open(OUT / "logo.png"))
    make_photos()
    print("done", sorted(p.name for p in OUT.iterdir()))
