#!/usr/bin/env python3
"""Fail when a local href/src does not resolve, or a homepage project card is missing."""

from __future__ import annotations

import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[2]
ATTR = re.compile(r"""(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""", re.I)
SKIP_SCHEME = {"http", "https", "mailto", "tel", "data", "javascript", "blob", "ftp"}
SCAN_GLOBS = (
    "index.html",
    "projects/*.html",
    "shells/*.html",
    "demos/**/*.html",
)


def pages() -> list[Path]:
    found: list[Path] = []
    skip = {"dist", "node_modules"}
    for pattern in SCAN_GLOBS:
        for path in sorted(ROOT.glob(pattern)):
            if skip.intersection(path.relative_to(ROOT).parts):
                continue
            found.append(path)
    return found


def local_path(url: str) -> str | None:
    value = url.strip()
    if not value or value.startswith(("#", "//")):
        return None
    parsed = urlparse(value)
    if parsed.scheme.lower() in SKIP_SCHEME:
        return None
    path = unquote(parsed.path)
    return path or None


def demo_root(page: Path) -> Path | None:
    try:
        rel = page.resolve().relative_to(ROOT)
    except ValueError:
        return None
    if len(rel.parts) >= 2 and rel.parts[0] == "demos":
        return ROOT / "demos" / rel.parts[1]
    return None


def candidates(page: Path, path: str) -> list[Path]:
    if path.startswith("/"):
        roots = [ROOT]
        demo = demo_root(page)
        if demo is not None:
            roots.append(demo)
        return [(root / path.lstrip("/")).resolve() for root in roots]
    return [(page.parent / path).resolve()]


def exists_target(target: Path) -> bool:
    if target.is_file():
        return True
    if target.is_dir() and (target / "index.html").is_file():
        return True
    return False


def inside_repo(target: Path) -> bool:
    try:
        target.relative_to(ROOT)
        return True
    except ValueError:
        return False


def main() -> int:
    errors: list[str] = []
    html_pages = pages()
    if not html_pages:
        errors.append("no HTML pages found to scan")

    for page in html_pages:
        rel_page = page.relative_to(ROOT)
        try:
            text = page.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            errors.append(f"unreadable page: {rel_page}")
            continue
        for match in ATTR.finditer(text):
            url = next(group for group in match.groups() if group is not None)
            path = local_path(url)
            if path is None:
                continue
            resolved = candidates(page, path)
            if not any(inside_repo(target) and exists_target(target) for target in resolved):
                errors.append(f"missing local file: {rel_page} -> {url}")

    index = ROOT / "index.html"
    if not index.is_file():
        errors.append("missing homepage: index.html")
    else:
        for match in ATTR.finditer(index.read_text(encoding="utf-8")):
            url = next(group for group in match.groups() if group is not None)
            path = local_path(url)
            if path is None:
                continue
            target = (index.parent / path).resolve() if not path.startswith("/") else (ROOT / path.lstrip("/")).resolve()
            if not inside_repo(target):
                continue
            rel = target.relative_to(ROOT)
            if rel.parts[:1] == ("projects",) and rel.suffix.lower() in {".html", ".md"}:
                if not target.is_file():
                    errors.append(f"missing project card: {url}")

    if errors:
        print("links failed:")
        for item in errors:
            print(f"  {item}")
        return 1
    print(f"links passed: {len(html_pages)} pages")
    return 0


if __name__ == "__main__":
    sys.exit(main())
