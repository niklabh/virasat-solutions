#!/usr/bin/env python3
"""Copy the shared layout from index.html into every other page.

The top contact bar, header/navigation, footer, floating WhatsApp button and
lightbox are repeated in every *.html file (the site has no build step, so
each page must be complete on its own). Edit them in index.html only, then run:

    python3 scripts/sync-layout.py

Each block is the text between its two marker comments, inclusive:
  HEADER: "<!-- ===== Top contact bar" ... "</header>"
  FOOTER: "<!-- ===== Footer"          ... "</dialog>"
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOCKS = {
    "header": re.compile(r"  <!-- ===== Top contact bar.*?</header>\n", re.S),
    "footer": re.compile(r"  <!-- ===== Footer.*?</dialog>\n", re.S),
}


def main() -> int:
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    parts = {}
    for name, rx in BLOCKS.items():
        m = rx.search(source)
        if not m:
            sys.exit(f"index.html: {name} block not found")
        parts[name] = m.group(0)

    changed = 0
    for page in sorted(ROOT.glob("*.html")):
        if page.name == "index.html":
            continue
        text = page.read_text(encoding="utf-8")
        new = text
        for name, rx in BLOCKS.items():
            new, n = rx.subn(lambda _m, b=parts[name]: b, new, count=1)
            if n != 1:
                sys.exit(f"{page.name}: {name} block not found")
        if new != text:
            page.write_text(new, encoding="utf-8")
            changed += 1
            print(f"updated {page.name}")
    print(f"{changed} page(s) updated")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
