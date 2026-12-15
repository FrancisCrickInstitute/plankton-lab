#!/usr/bin/env python3
"""
Download openly licensed plankton images listed in images/sources.json into
the grouped folders under images/, and record who made each one and under
what licence.

Only files that are public domain, CC0 or CC BY / CC BY-SA are kept.
NonCommercial (NC), NoDerivatives (ND) and GFDL-only files are skipped.

Usage (from the repo root, Python 3.8+, no extra packages needed):

    python3 scripts/fetch_images.py                 # fetch everything
    python3 scripts/fetch_images.py --only zooplankton/copepods
    python3 scripts/fetch_images.py --rebuild       # after deleting images you don't want:
                                                    # tidies CREDITS.md and the contact sheet

Afterwards open images/contact-sheet.html to look through what was downloaded,
delete any that aren't suitable, then run with --rebuild.
"""
import argparse
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "images")
SOURCES = os.path.join(IMAGES, "sources.json")
CREDITS_JSON = os.path.join(IMAGES, "_credits.json")
API = "https://commons.wikimedia.org/w/api.php"
UA = "PlanktonOutreachImageFetcher/1.0 (school outreach project; contact via repository)"
OK_MIME = {"image/jpeg", "image/png", "image/tiff", "image/webp"}


# ---------------------------------------------------------------- network
def http_get(url, binary=False, retries=6):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            break
        except urllib.error.HTTPError as ex:
            # Wikimedia rate-limits bursts of requests: wait as asked, or back off.
            if ex.code not in (429, 503) or attempt == retries:
                raise
            wait = ex.headers.get("Retry-After")
            wait = int(wait) if wait and wait.isdigit() else 5 * 2 ** attempt
            print(f"  (server busy, waiting {wait}s)")
            time.sleep(min(wait, 120))
    time.sleep(1)  # be polite to the servers
    return data if binary else data.decode("utf-8")


def api(**params):
    params.update({"format": "json", "formatversion": "2"})
    return json.loads(http_get(API + "?" + urllib.parse.urlencode(params)))


# ---------------------------------------------------------------- licences
def strip_html(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def licence_ok(short):
    """True for public domain / CC0 / CC BY / CC BY-SA; False for NC, ND, GFDL-only etc."""
    s = (short or "").lower()
    if not s or "nc" in re.split(r"[^a-z]+", s) or "nd" in re.split(r"[^a-z]+", s):
        return False
    if "non-commercial" in s or "noncommercial" in s or "no deriv" in s:
        return False
    return bool(re.search(r"public domain|\bpd\b|^pd|cc0|cc[ -]?by", s))


def file_infos(titles, width):
    """Commons imageinfo for up to 50 file titles -> {title: info}"""
    out = {}
    for i in range(0, len(titles), 50):
        res = api(action="query", prop="imageinfo", titles="|".join(titles[i:i + 50]),
                  iiprop="url|mime|size|extmetadata", iiurlwidth=str(width))
        for page in res.get("query", {}).get("pages", []):
            if page.get("missing") or not page.get("imageinfo"):
                out[page["title"]] = None
                continue
            ii = page["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            get = lambda k: (meta.get(k) or {}).get("value", "")
            out[page["title"]] = {
                "title": page["title"],
                "mime": ii.get("mime"),
                "download": ii.get("thumburl") or ii.get("url"),
                "source": ii.get("descriptionurl"),
                "author": strip_html(get("Artist")) or strip_html(get("Credit")) or "Unknown",
                "licence": strip_html(get("LicenseShortName")),
                "licence_url": strip_html(get("LicenseUrl")),
                "description": strip_html(get("ImageDescription"))[:300],
            }
    return out


def category_files(cat, limit):
    res = api(action="query", list="categorymembers", cmtitle=cat, cmtype="file", cmlimit=str(min(500, limit * 4)))
    return [m["title"] for m in res.get("query", {}).get("categorymembers", [])]


# ---------------------------------------------------------------- helpers
def slug(title, ext_from):
    name = re.sub(r"^File:", "", title)
    base, _ = os.path.splitext(name)
    ext = os.path.splitext(urllib.parse.urlparse(ext_from).path)[1].lower() or ".jpg"
    base = re.sub(r"[^A-Za-z0-9 _.-]+", "", base).strip().replace(" ", "-").lower()
    return (base[:80] or "image") + ext


def load_credits():
    if os.path.exists(CREDITS_JSON):
        with open(CREDITS_JSON) as f:
            return json.load(f)
    return {}


def save_outputs(credits):
    # drop entries whose file has been deleted
    credits = {k: v for k, v in credits.items() if os.path.exists(os.path.join(IMAGES, k))}
    with open(CREDITS_JSON, "w") as f:
        json.dump(credits, f, indent=1, sort_keys=True)

    groups = {}
    for path, c in sorted(credits.items()):
        groups.setdefault(os.path.dirname(path), []).append((path, c))

    md = ["# Image credits", "",
          "Images in this folder are used under the licences below. Plankton drawings in the activities are made for this project and are not listed here.",
          "Generated by `scripts/fetch_images.py` - edit `images/_credits.json` by hand for images you add yourself, then run `--rebuild`.", ""]
    for g, rows in groups.items():
        md += [f"## {g}", "", "| File | Title / description | Author | Licence | Source |", "|---|---|---|---|---|"]
        for path, c in rows:
            lic = f"[{c['licence']}]({c['licence_url']})" if c.get("licence_url") else c["licence"]
            sa = " (share-alike)" if "sa" in re.split(r"[^a-z]+", c["licence"].lower()) else ""
            md.append(f"| `{os.path.basename(path)}` | {c.get('title','').replace('|','/')} | {c['author'].replace('|','/')} | {lic}{sa} | [link]({c['source']}) |")
        md.append("")
    with open(os.path.join(IMAGES, "CREDITS.md"), "w") as f:
        f.write("\n".join(md))

    cards = []
    for g, rows in groups.items():
        cards.append(f"<h2>{html.escape(g)} <small>({len(rows)})</small></h2><div class='g'>")
        for path, c in rows:
            cards.append(f"<figure><img loading='lazy' src='{html.escape(path)}'><figcaption><b>{html.escape(os.path.basename(path))}</b><br>"
                         f"{html.escape(c['author'][:60])} &middot; {html.escape(c['licence'])}</figcaption></figure>")
        cards.append("</div>")
    page = ("<!DOCTYPE html><meta charset='utf-8'><title>Image contact sheet</title><style>body{font-family:sans-serif;margin:20px;background:#f4f7f7}"
            ".g{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}figure{margin:0;background:#fff;padding:8px;border-radius:10px}"
            "img{width:100%;height:170px;object-fit:contain;background:#ddd}figcaption{font-size:12px;word-break:break-all}</style>"
            "<h1>Downloaded images</h1><p>Delete any files that aren't suitable, then run <code>python3 scripts/fetch_images.py --rebuild</code>.</p>"
            + "".join(cards))
    with open(os.path.join(IMAGES, "contact-sheet.html"), "w") as f:
        f.write(page)
    return credits


def download(url, dest):
    if os.path.exists(dest):
        return "exists"
    data = http_get(url, binary=True)
    with open(dest, "wb") as f:
        f.write(data)
    return "saved"


# ---------------------------------------------------------------- main
def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--only", help="only this group, e.g. zooplankton/copepods")
    ap.add_argument("--width", type=int, default=1280, help="download width in pixels (default 1280)")
    ap.add_argument("--rebuild", action="store_true", help="no downloads; tidy CREDITS.md and contact sheet")
    args = ap.parse_args(argv)

    credits = load_credits()
    if args.rebuild:
        credits = save_outputs(credits)
        print(f"Rebuilt credits for {len(credits)} images.")
        return 0

    with open(SOURCES) as f:
        groups = json.load(f)["groups"]
    skipped, manual = [], []
    for group, entries in groups.items():
        if args.only and group != args.only:
            continue
        folder = os.path.join(IMAGES, group)
        os.makedirs(folder, exist_ok=True)
        print(f"\n== {group}")
        for e in entries:
            try:
                if "manual" in e:
                    manual.append((group, e))
                    continue
                if "url" in e:
                    rel = os.path.join(group, e["file"])
                    st = download(e["url"], os.path.join(IMAGES, rel))
                    credits[rel] = {"title": e.get("title", ""), "author": e.get("author", "Unknown"), "licence": e["licence"],
                                    "licence_url": e.get("licence_url", ""), "source": e.get("source", e["url"])}
                    print(f"  {st}: {e['file']}")
                    continue
                if "commons" in e:
                    titles, limit = [e["commons"]], 1
                else:
                    titles, limit = category_files(e["commons_category"], e.get("limit", 8)), e.get("limit", 8)
                    if not titles:
                        print(f"  (no files found in {e['commons_category']} - check the category name)")
                        continue
                infos = file_infos(titles, args.width)
                kept = 0
                for t in titles:
                    info = infos.get(t)
                    if kept >= limit:
                        break
                    if not info:
                        print(f"  (not found: {t})")
                        continue
                    if info["mime"] not in OK_MIME:
                        continue
                    if not licence_ok(info["licence"]):
                        skipped.append((t, info["licence"]))
                        continue
                    rel = os.path.join(group, slug(t, info["download"]))
                    st = download(info["download"], os.path.join(IMAGES, rel))
                    credits[rel] = {k: info[k] for k in ("title", "author", "licence", "licence_url", "source", "description")}
                    kept += 1
                    print(f"  {st}: {os.path.basename(rel)}  [{info['licence']}]")
            except Exception as ex:  # keep going if one source fails
                print(f"  ! problem with {e}: {ex}")
            save_outputs(credits)

    credits = save_outputs(credits)
    print(f"\nDone: {len(credits)} images recorded in images/CREDITS.md")
    if skipped:
        print(f"Skipped {len(skipped)} files with licences we can't use (e.g. {skipped[0][1]}).")
    for g, e in manual:
        print(f"Download by hand into images/{g}/: {e.get('title','')} - {e['manual']} ({e.get('licence','check licence')})")
        print("  then add it to images/_credits.json and run --rebuild")
    print("Now open images/contact-sheet.html to review them.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
