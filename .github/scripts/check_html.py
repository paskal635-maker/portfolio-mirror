#!/usr/bin/env python3
"""Fail on HTML parse problems a browser would choke on. Ignore style nits."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW_TEXT = {"script", "style", "textarea", "title"}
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


def skip_comment(text: str, start: int) -> tuple[int, str | None]:
    end = text.find("-->", start + 4)
    if end < 0:
        return len(text), "unclosed HTML comment"
    return end + 3, None


def read_tag(text: str, start: int) -> tuple[int, str, str | None]:
    i = start + 1
    n = len(text)
    quote = None
    while i < n:
        ch = text[i]
        if quote:
            if ch == quote:
                quote = None
            i += 1
            continue
        if ch in {'"', "'"}:
            quote = ch
            i += 1
            continue
        if ch == ">":
            return i + 1, text[start : i + 1], None
        i += 1
    if quote:
        return n, text[start:], "unclosed quoted attribute"
    return n, text[start:], "truncated tag"


def tag_name(tag: str) -> tuple[str, bool]:
    body = tag[1:-1].strip() if tag.endswith(">") else tag[1:].strip()
    closing = body.startswith("/")
    if closing:
        body = body[1:].strip()
    name = []
    for ch in body:
        if ch.isspace() or ch in {"/", ">"}:
            break
        name.append(ch.lower())
    return "".join(name), closing


def check_file(path: Path) -> list[str]:
    rel = path.relative_to(ROOT)
    errors: list[str] = []
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return [f"{rel}: not valid UTF-8"]
    if "\x00" in text:
        errors.append(f"{rel}: contains a NUL byte")

    i = 0
    n = len(text)
    raw = None
    while i < n:
        if raw:
            close = f"</{raw}"
            found = text.lower().find(close, i)
            if found < 0:
                errors.append(f"{rel}: unclosed <{raw}>")
                break
            i = found
            raw = None
            continue
        if text.startswith("<!--", i):
            i, err = skip_comment(text, i)
            if err:
                errors.append(f"{rel}: {err}")
            continue
        if text[i] != "<":
            i += 1
            continue
        nxt, tag, err = read_tag(text, i)
        if err:
            errors.append(f"{rel}: {err}")
            break
        name, closing = tag_name(tag)
        if name in RAW_TEXT and not closing and not tag.rstrip().endswith("/>"):
            raw = name
        i = nxt
    if raw:
        errors.append(f"{rel}: unclosed <{raw}>")
    return errors


def main() -> int:
    html_pages = pages()
    errors: list[str] = []
    if not html_pages:
        errors.append("no HTML pages found to scan")
    for page in html_pages:
        errors.extend(check_file(page))
    if errors:
        print("html failed:")
        for item in errors:
            print(f"  {item}")
        return 1
    print(f"html passed: {len(html_pages)} pages")
    return 0


if __name__ == "__main__":
    sys.exit(main())
