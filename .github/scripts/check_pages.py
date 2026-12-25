#!/usr/bin/env python3
"""Serve the static site and require HTTP 200 plus expected project names."""

from __future__ import annotations

import sys
import threading
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HOST = "127.0.0.1"
HOME_NAMES = (
    "Jobfinder",
    "VibeBase / VibeHub",
    "Levin_test",
    "Parser MSP",
    "TradeSystem",
    "Aether VPN",
    "Meshatter",
)
CARDS = (
    ("/projects/jobfinder.html", "Jobfinder"),
    ("/projects/vibebase.html", "VibeBase / VibeHub"),
    ("/projects/levin-test.html", "Levin_test"),
    ("/projects/parser-msp.html", "Parser MSP"),
    ("/projects/trade-system.html", "TradeSystem"),
    ("/projects/aether-vpn.html", "Aether VPN"),
    ("/projects/meshatter.html", "Meshatter"),
)


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format: str, *args) -> None:  # noqa: A003
        return


def fetch(url: str) -> tuple[int, str]:
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            body = response.read().decode("utf-8", errors="replace")
            return response.status, body
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        return exc.code, body


def main() -> int:
    server = ThreadingHTTPServer((HOST, 0), QuietHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    port = server.server_address[1]
    base = f"http://{HOST}:{port}"
    errors: list[str] = []
    try:
        status, body = fetch(base + "/")
        if status != 200:
            errors.append(f"homepage HTTP {status}")
        else:
            for name in HOME_NAMES:
                if name not in body:
                    errors.append(f"homepage missing project name: {name}")
        for path, name in CARDS:
            status, body = fetch(base + path)
            if status != 200:
                errors.append(f"{path} HTTP {status}")
                continue
            if name not in body:
                errors.append(f"{path} missing project name: {name}")
        status, body = fetch(base + "/projects/levin-test.html")
        if status != 200:
            errors.append("Levin_test card HTTP " + str(status))
        elif "Levin_test" not in body:
            errors.append("Levin_test card missing project name")
    finally:
        server.shutdown()
        server.server_close()

    if errors:
        print("pages failed:")
        for item in errors:
            print(f"  {item}")
        return 1
    print("pages passed: homepage and project cards")
    return 0


if __name__ == "__main__":
    sys.exit(main())
