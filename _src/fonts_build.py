#!/usr/bin/env python3
"""Build small, self-contained font subsets for the game.

Uses Google Fonts CSS `text=` subsets so the final HTML works completely offline.
Run from anywhere: python _src/fonts_build.py
"""
from __future__ import annotations

import base64
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
FONT_DIR = ROOT / "fonts"
FONT_DIR.mkdir(exist_ok=True)
CACHE_DIR = ROOT / ".fontcache"
CACHE_DIR.mkdir(exist_ok=True)

CURL = [
    "curl.exe", "-k", "-sS", "-L", "--retry", "3", "--retry-delay", "2",
    "--connect-timeout", "20", "--max-time", "90",
]


def run_curl(args: list[str]) -> bytes:
    proc = subprocess.run(CURL + args, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError(f"curl failed ({proc.returncode}): {proc.stderr.decode('utf-8', 'replace')[:500]}")
    return proc.stdout


def collect_text() -> tuple[str, str, str]:
    """Return (all_chars, cjk_chars, latin_chars)."""
    files = ["template.html", "app.js", "regular.data.js", "chem.data.js", "art-a.data.js", "art-b.data.js"]
    chunks: list[str] = []
    for name in files:
        p = ROOT / name
        if p.exists():
            chunks.append(p.read_text(encoding="utf-8"))
    if not any((ROOT / n).exists() for n in ["chem.data.js", "art-a.data.js", "art-b.data.js"]):
        print("WARNING: content files missing; collecting from available files only.", file=sys.stderr)
    text = "\n".join(chunks)

    # keep printable characters that could appear in the document
    all_chars = sorted({c for c in text if c.isprintable() and c not in "\t\r\n"})
    cjk = [c for c in all_chars if ord(c) >= 0x2E80 or c in "「」『』《》〈〉【】·—…、，。！？：；“”‘’（）"]
    cjk_set = set(cjk) | set("，。！？：；、（）「」『』《》〈〉【】“”‘’·—…～＋×÷→←↑↓①②③④⑤⑥⑦⑧⑨⑩")
    latin_set = {chr(c) for c in range(0x21, 0x7F)} | set("∞·—–’‘“”×÷→←↑↓①②③④⑤⑥⑦⑧⑨⑩℃")
    return "".join(all_chars), "".join(sorted(cjk_set)), "".join(sorted(latin_set))


def chunks(s: str, size: int) -> list[str]:
    return [s[i : i + size] for i in range(0, len(s), size)]


def fetch_css(family: str, spec: str, text: str) -> str:
    key = hashlib.sha1((family + spec + text).encode()).hexdigest()[:16]
    cache = CACHE_DIR / f"css-{key}.txt"
    if cache.exists() and cache.stat().st_size > 20:
        return cache.read_text(encoding="utf-8")
    import urllib.parse

    q = urllib.parse.quote(text, safe="")
    family_q = family.replace(" ", "+")
    axis = f":{spec}" if spec else ""
    url = f"https://fonts.googleapis.com/css2?family={family_q}{axis}&text={q}&display=swap"
    for attempt in range(3):
        try:
            raw = run_curl([url, "-H", f"User-Agent: {UA}"]).decode("utf-8")
            if "@font-face" in raw:
                cache.write_text(raw, encoding="utf-8")
                return raw
            print(f"  attempt {attempt + 1}: unexpected response for {family}: {raw[:160]!r}", file=sys.stderr)
        except Exception as e:
            print(f"  attempt {attempt + 1}: {e}", file=sys.stderr)
        time.sleep(1.5)
    raise RuntimeError(f"Could not fetch CSS for {family} {spec}")


def fetch_font(url: str) -> bytes:
    key = hashlib.sha1(url.encode()).hexdigest()[:16]
    cache = CACHE_DIR / f"font-{key}.bin"
    if cache.exists() and cache.stat().st_size > 1000:
        return cache.read_bytes()
    for attempt in range(3):
        try:
            data = run_curl([url, "-H", f"User-Agent: {UA}"])
            if len(data) > 1000:
                cache.write_bytes(data)
                return data
        except Exception as e:
            print(f"  font download retry: {e}", file=sys.stderr)
        time.sleep(1.5)
    raise RuntimeError(f"Could not download font {url}")


def make_rules(family: str, spec: str, text: str, limit: int = 320) -> tuple[list[str], dict]:
    rules: list[str] = []
    stats = {"family": family, "spec": spec, "chunks": 0, "bytes": 0}
    parts = chunks(text, limit)
    for idx, part in enumerate(parts):
        css = fetch_css(family, spec, part)
        # split into @font-face blocks
        blocks = re.findall(r"@font-face\s*\{[^}]*\}", css, flags=re.S)
        if not blocks:
            print(f"  no @font-face block for {family} {spec} chunk {idx}", file=sys.stderr)
            continue
        for block in blocks:
            m = re.search(r"url\((https://[^)]+)\)\s*format\('([^']+)'\)", block)
            if not m:
                print("  no url in block", file=sys.stderr)
                continue
            url, fmt = m.group(1), m.group(2)
            data = fetch_font(url)
            stats["bytes"] += len(data)
            b64 = base64.b64encode(data).decode("ascii")
            block = block.replace(m.group(0), f"url(data:font/{fmt.replace('woff2', 'woff2').replace('truetype', 'ttf')};base64,{b64}) format('{fmt}')")
            rules.append(block.strip())
            stats["chunks"] += 1
    return rules, stats


def main() -> None:
    all_chars, cjk_chars, latin_chars = collect_text()
    print(f"Characters: all={len(all_chars)}, cjk={len(cjk_chars)}, latin={len(latin_chars)}")
    cjk_and_latin = cjk_chars + latin_chars
    requests = [
        ("Noto Serif SC", "wght@700;900", cjk_and_latin, 340),
        ("Noto Sans SC", "wght@400;500;700", cjk_and_latin, 340),
        ("Ma Shan Zheng", "", "新岁有「化」说把看到的给台上听心有灵犀竞猜化合物线索已就位年快乐，。", 60),
        ("Bodoni Moda", "ital,wght@0,600;0,700;1,600", latin_chars, 260),
    ]
    all_rules: list[str] = []
    stats_all: list[dict] = []
    for family, spec, text, limit in requests:
        print(f"Fetching {family} {spec} ({len(text)} chars)...")
        rules, stats = make_rules(family, spec, text, limit=limit)
        all_rules.extend(rules)
        stats_all.append(stats)
        print(f"  {len(rules)} faces, {stats['bytes'] / 1024:.1f} KB raw")
    css = "/* Self-contained font subsets — built from Google Fonts (OFL). */\n" + "\n".join(all_rules) + "\n"
    (ROOT / "fonts.css").write_text(css, encoding="utf-8")
    (FONT_DIR / "font-report.json").write_text(json.dumps(stats_all, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote fonts.css — {len(css) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
