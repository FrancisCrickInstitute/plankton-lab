#!/usr/bin/env python3
"""
Stamp every link to our own .js and .css files with a version taken from the
file's contents, e.g. src="../js/common.js?v=3f9a1c2e".

Browsers keep these files for a while. Without the stamp, a visitor can get a
new page with an old script, and the page breaks. When a file changes, its
stamp changes, so browsers fetch the new copy.

Usage (from the repo root, Python 3.8+, no extra packages needed):

    python3 scripts/version_assets.py           # update the stamps after changing any .js or .css file
    python3 scripts/version_assets.py --check   # only report stale stamps (exits 1 if any)
"""
import argparse
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINK = re.compile(r'(?P<attr>(?:src|href)=")(?P<path>[^"?#:]+\.(?:js|css))(?:\?v=[^"]*)?"')


def stamp(path):
    with open(path, "rb") as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def pages():
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if not x.startswith(".") and x != "images"]
        for name in files:
            if name.endswith(".html"):
                yield os.path.join(d, name)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="report stale stamps without changing files")
    args = ap.parse_args()

    stale = []
    for page in sorted(pages()):
        with open(page, encoding="utf-8") as f:
            text = f.read()

        def fix(m):
            target = os.path.normpath(os.path.join(os.path.dirname(page), m["path"]))
            if not os.path.isfile(target):
                return m.group(0)
            return f'{m["attr"]}{m["path"]}?v={stamp(target)}"'

        new = LINK.sub(fix, text)
        if new != text:
            stale.append(os.path.relpath(page, ROOT))
            if not args.check:
                with open(page, "w", encoding="utf-8") as f:
                    f.write(new)

    if args.check:
        if stale:
            print("Stale version stamps in:\n  " + "\n  ".join(stale))
            print("Run: python3 scripts/version_assets.py")
            sys.exit(1)
        print("All version stamps are up to date.")
    else:
        print(f"Updated {len(stale)} page(s)." if stale else "All version stamps were already up to date.")


if __name__ == "__main__":
    main()
