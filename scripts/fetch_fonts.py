#!/usr/bin/env python3
"""Download Google Fonts woff2 files for offline self-hosting.

Fetches only the subsets we need (latin + latin-ext + devanagari) and writes
them to frontend/public/fonts/ with a manifest printed for @font-face wiring.
Idempotent: skips files that already exist with matching size.
"""
from __future__ import annotations

import re
import sys
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "frontend" / "public" / "fonts"

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)

# family -> (css2 query, keep-subsets, filename prefix)
FONTS = {
    "Fraunces": ("Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900",
                 {"latin", "latin-ext"}, "fraunces-var"),
    "Plus Jakarta Sans": ("Plus+Jakarta+Sans:wght@400;500;600;700;800",
                          {"latin", "latin-ext"}, "jakarta-var"),
    "Space Mono": ("Space+Mono:wght@400;700", {"latin"}, "spacemono"),
    "Noto Sans Devanagari": ("Noto+Sans+Devanagari:wght@400;500;600;700",
                             {"latin", "devanagari"}, "noto-dev"),
}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        if r.status != 200:
            raise RuntimeError(f"{r.status} for {url}")
        return r.read()


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for family, (query, keep, prefix) in FONTS.items():
        css = fetch(
            f"https://fonts.googleapis.com/css2?family={query}&display=swap"
        ).decode("utf-8")
        # Split into @font-face blocks with their subset comment
        blocks = re.findall(
            r"/\*\s*([a-z-]+)\s*\*/\s*@font-face\s*{(.*?)}", css, re.S
        )
        n = 0
        for subset, body in blocks:
            if subset not in keep:
                continue
            style = re.search(r"font-style:\s*(\w+)", body).group(1)
            weight = re.search(r"font-weight:\s*([^;]+)", body).group(1).strip()
            url = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
            wtag = weight.replace(" ", "")
            name = f"{prefix}-{subset}-{style}-{wtag}.woff2"
            dest = OUT / name
            data = fetch(url)
            if dest.exists() and dest.stat().st_size == len(data):
                print(f"skip  {name} (cached)")
            else:
                dest.write_bytes(data)
                print(f"wrote {name} {len(data)//1024}kB")
            total += len(data)
            n += 1
        if n == 0:
            print(f"WARN: no blocks kept for {family}")
    print(f"TOTAL {total//1024}kB in {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
