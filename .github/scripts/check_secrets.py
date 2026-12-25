#!/usr/bin/env python3
"""Fail on committed tokens, private keys, and .env files. Never print secret values."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KEY_NAMES = {"id_rsa", "id_dsa", "id_ecdsa", "id_ed25519"}
ENV_OK = {".env.example", ".env.sample", ".env.template"}
TOKEN_RES = [
    re.compile(r"ghp_[A-Za-z0-9]{20,}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"gho_[A-Za-z0-9]{20,}"),
    re.compile(r"ghu_[A-Za-z0-9]{20,}"),
    re.compile(r"ghs_[A-Za-z0-9]{20,}"),
    re.compile(r"ghr_[A-Za-z0-9]{20,}"),
    re.compile(r"xox[baprs]-[A-Za-z0-9-]{10,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}"),
    re.compile(r"AIza[0-9A-Za-z_-]{20,}"),
    re.compile(r"\b\d{8,12}:[A-Za-z0-9_-]{30,}\b"),
]
BEGIN = ("-" * 5) + "BEGIN "
END = "PRIVATE" + " KEY" + ("-" * 5)


def main() -> int:
    listed = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).split(b"\0")
    errors: list[str] = []
    scanned = 0
    for raw in listed:
        if not raw:
            continue
        rel = raw.decode()
        path = ROOT / rel
        name = path.name
        if name == ".env" or (name.startswith(".env.") and name not in ENV_OK):
            errors.append(f"secret-like file: {rel} (.env)")
            continue
        if name in KEY_NAMES or name.endswith((".p12", ".pfx")):
            errors.append(f"secret-like file: {rel} (private key)")
            continue
        if not path.is_file():
            continue
        scanned += 1
        data = path.read_bytes()
        if BEGIN.encode() in data and END.encode() in data:
            errors.append(f"secret-like content in {rel} (private key)")
            continue
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            continue
        if any(pattern.search(text) for pattern in TOKEN_RES):
            errors.append(f"secret-like content in {rel} (token)")

    if errors:
        print("secrets failed:")
        for item in errors:
            print(f"  {item}")
        return 1
    print(f"secrets passed: {scanned} committed files")
    return 0


if __name__ == "__main__":
    sys.exit(main())
