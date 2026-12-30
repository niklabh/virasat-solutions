#!/usr/bin/env python3
"""Rebuild sitemap.xml from the HTML pages.

Lists every page except 404.html, with the product photos each page shows
(so they can appear in Google Images) and the product catalogue PDF.
Run after adding or renaming a page or a product photo:

    python3 scripts/build-sitemap.py
"""
import datetime
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://virasatsolutions.in/"
EXTRA = ["assets/docs/virasat-solutions-product-catalogue.pdf"]
PRIORITY = {"index.html": "1.0", "products.html": "0.9", "archival-boxes.html": "0.9", "folders-enclosures.html": "0.9",
            "photo-storage.html": "0.9", "collections.html": "0.8", "services.html": "0.8", "contact.html": "0.8",
            "materials.html": "0.8", "standard-dimensions.html": "0.8", "knowledge-centre.html": "0.7", "about.html": "0.7"}


def lastmod(path: pathlib.Path) -> str:
    """Date of the file's last git commit, or today if it has uncommitted changes."""
    try:
        dirty = subprocess.run(["git", "status", "--porcelain", "--", path.name], cwd=path.parent,
                               capture_output=True, text=True).stdout.strip()
        if not dirty:
            out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(path.relative_to(ROOT))], cwd=ROOT,
                                 capture_output=True, text=True).stdout.strip()
            if out:
                return out
    except (OSError, ValueError):
        pass
    return datetime.date.today().isoformat()


def main() -> None:
    pages = sorted(p for p in ROOT.glob("*.html") if p.name != "404.html")
    pages.sort(key=lambda p: (p.name != "index.html", p.name))
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
           '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    for page in pages:
        html = page.read_text(encoding="utf-8")
        if 'name="robots" content="noindex' in html:
            continue
        images = []
        for src in re.findall(r'(?:src|data-full)="(assets/img/products/[^"]+\.webp)"', html):
            src = src.replace("-sm.webp", ".webp")
            if src not in images and (ROOT / src).exists():
                images.append(src)
        loc = BASE if page.name == "index.html" else BASE + page.name
        prio = PRIORITY.get(page.name, "0.6")
        out.append(f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{lastmod(page)}</lastmod>\n    <priority>{prio}</priority>")
        out += [f"    <image:image><image:loc>{BASE}{i}</image:loc></image:image>" for i in images]
        out.append("  </url>")
    for extra in EXTRA:
        if (ROOT / extra).exists():
            out.append(f"  <url>\n    <loc>{BASE}{extra}</loc>\n    <lastmod>{lastmod(ROOT / extra)}</lastmod>\n    <priority>0.6</priority>\n  </url>")
    out.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"sitemap.xml: {len(pages)} pages")


if __name__ == "__main__":
    main()
