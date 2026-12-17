#!/usr/bin/env python3
"""Make a print-ready PDF of a booklet with every page as an image.

Some printers struggle with transparency in PDFs (and with fine vector
detail). This renders the booklet in headless Chromium, rasterises each
page at 300 dpi and puts the images in a new A4 PDF, so the printer only
gets flat pictures. Print the result at actual size (100 %).

Usage:
    python3 make-pdf.py [booklet] [lang] [out.pdf] [pages]
    python3 make-pdf.py 3d nb               # -> booklet-3d-nb.pdf
    python3 make-pdf.py 3d nb lenses.pdf 2-3   # only pages 2 to 3

booklet: main, addon or 3d (default 3d). lang: en or nb (default en).

Needs: Python Playwright with Chromium, pdftoppm (poppler-utils), Pillow.
"""
import pathlib
import subprocess
import sys
import tempfile

from PIL import Image
from playwright.sync_api import sync_playwright

DPI = 300
FILES = {"main": "booklet.html", "addon": "booklet-addon.html", "3d": "booklet-3d.html"}

here = pathlib.Path(__file__).resolve().parent
booklet = sys.argv[1] if len(sys.argv) > 1 else "3d"
lang = sys.argv[2] if len(sys.argv) > 2 else "en"
out = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else f"booklet-{booklet}-{lang}.pdf").resolve()
first, last = (sys.argv[4].split("-") + [None])[:2] if len(sys.argv) > 4 else (None, None)
pick = ["-f", first, "-l", last or first] if first else []

url = (here / FILES[booklet]).as_uri() + f"?lang={lang}"

with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    vector = tmp / "vector.pdf"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(url)
        page.wait_for_load_state("networkidle")
        page.evaluate("document.fonts.ready")
        page.pdf(path=str(vector), prefer_css_page_size=True, print_background=True)
        browser.close()

    subprocess.run(["pdftoppm", "-r", str(DPI), *pick, "-png", str(vector), str(tmp / "p")], check=True)
    pages = sorted(tmp.glob("p-*.png"))
    images = [Image.open(f).convert("RGB") for f in pages]
    images[0].save(out, save_all=True, append_images=images[1:], resolution=DPI, quality=95)

print(f"{out} ({len(images)} pages, {DPI} dpi)")
