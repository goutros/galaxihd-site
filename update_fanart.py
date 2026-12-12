"""Build fanart.json from assets/fanart/<platform>@<handle>/ folders.

One folder per artist, e.g. assets/fanart/discord@teeth.ling/ or assets/fanart/x@someone/.
Platforms with an icon on the site: discord, x, instagram, tiktok, youtube (anything else shows a plain @).
Pinned artists first (PINNED), then A-Z by handle; art A-Z by filename (git checkouts reset file dates, so dates are not usable).
Favourites: move a piece into the artist's "starred" subfolder; starred art is listed first and gets a star badge on the site. Runs on push via .github/workflows/update-videos.yml.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).parent
IMAGES = {".png", ".jpg", ".jpeg", ".gif", ".webp"}
PINNED = ["teeth.ling"]  # always shown first, in this order


THUMBS = ROOT / "assets" / "fanart-thumbs"  # gallery tiles load these; the viewer and links keep the full art
THUMB_W = 600  # 2x the widest column


def thumbs(artists):
    art = ROOT / "assets" / "fanart"
    for old in THUMBS.rglob("*.webp"):  # art removed, renamed or moved: its public copy goes too
        if not (art / old.relative_to(THUMBS).with_suffix("")).exists():
            old.unlink()
    try:
        from PIL import Image, ImageOps
    except ImportError:
        return print("Pillow not installed: no new thumbnails (the site falls back to the full art)")
    manifest = THUMBS / "hashes.json"  # source hashes: a corrected file under the same name gets a new thumbnail
    seen, hashes = json.loads(manifest.read_text()) if manifest.exists() else {}, {}
    for src in (ROOT / p for a in artists for p in a["images"]):
        name = src.relative_to(art).as_posix()
        out = THUMBS / (name + ".webp")
        try:
            digest = hashlib.sha256(src.read_bytes()).hexdigest()
            if seen.get(name, digest) != digest:
                out.unlink(missing_ok=True)
            if not out.exists():
                with Image.open(src) as im:
                    out.parent.mkdir(parents=True, exist_ok=True)
                    if getattr(im, "is_animated", False):
                        out.write_bytes(src.read_bytes())  # a resize would freeze it; browsers read the real type, not the name
                    else:
                        pic = ImageOps.exif_transpose(im)  # phone photos: apply the rotation tag, webp drops it
                        if pic.width > THUMB_W:
                            pic.convert("RGBA").resize((THUMB_W, round(pic.height * THUMB_W / pic.width)), Image.LANCZOS).save(out, quality=82)
                        else:  # already small (often pixel art): exact copy, so the gallery never asks for a missing file
                            pic.convert("RGBA").save(out, lossless=True)
            hashes[name] = digest
        except Exception as e:  # one bad image must not stop the workflow; the site shows the full art instead
            out.unlink(missing_ok=True)
            print(f"thumbnail skipped for {name}: {e}")
    THUMBS.mkdir(parents=True, exist_ok=True)
    manifest.write_text(json.dumps(hashes, indent=1, sort_keys=True) + "\n")


def build():
    artists = []
    for folder in sorted((ROOT / "assets" / "fanart").glob("*@*")):
        if not folder.is_dir():
            continue
        platform, handle = folder.name.split("@", 1)
        pics = lambda d: sorted(f for f in d.iterdir() if f.suffix.lower() in IMAGES) if d.is_dir() else []
        starred, rest = pics(folder / "starred"), pics(folder)
        if starred or rest:
            artists.append({"platform": platform.lower(), "handle": handle,
                            "starred": [f.relative_to(ROOT).as_posix() for f in starred],
                            "images": [f.relative_to(ROOT).as_posix() for f in starred + rest]})
    pin = lambda a: PINNED.index(a["handle"]) if a["handle"] in PINNED else len(PINNED)
    # pinned first, then artists with 2+ pieces (own rows), then single pieces (they share rows on the site)
    return sorted(artists, key=lambda a: (pin(a), len(a["images"]) < 2, a["handle"].lower()))


if __name__ == "__main__":
    artists = build()
    (ROOT / "fanart.json").write_text(json.dumps(artists, indent=1) + "\n")
    thumbs(artists)
    # self-check: folder name parsing keeps dots/underscores in handles
    assert "discord@teeth.ling".split("@", 1) == ["discord", "teeth.ling"]
