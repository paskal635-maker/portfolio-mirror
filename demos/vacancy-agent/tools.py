"""Two tools for the vacancy agent: HTTP fetch and a profile match.

The HTTP tool allows a packaged fixture, localhost, and one public JSON
endpoint. Everything else is refused before a request is sent.
"""

from __future__ import annotations

import json
from pathlib import Path
from urllib.parse import urlparse

import httpx

FIXTURE_NAME = "vacancy.json"
LOCAL_HOSTS = frozenset({"127.0.0.1", "localhost"})
PUBLIC_HOST = "httpbin.org"
PUBLIC_PATH = "/json"
MAX_BODY = 50_000

REJECT_MARKERS = (
    "1с",
    "1c",
    "bitrix",
    "wordpress",
    "unity",
    "react native",
    "unreal",
)


class ToolError(Exception):
    """The tool refused the call or the response was unusable."""


def fixture_root() -> Path:
    return Path(__file__).resolve().parent / "fixtures"


def http_get(url: str, *, root: Path | None = None, client: httpx.Client | None = None) -> dict:
    """Fetch JSON/text from an allowlisted URL.

    ``fixture://vacancy.json`` reads the packaged sample and does not touch the network.
    """
    parsed = urlparse(url.strip())
    if parsed.username or parsed.password:
        raise ToolError("userinfo is not allowed")

    if parsed.scheme == "fixture":
        name = (parsed.netloc or parsed.path.lstrip("/")).strip()
        if name != FIXTURE_NAME:
            raise ToolError("unknown fixture")
        path = (root or fixture_root()) / FIXTURE_NAME
        body = path.read_text(encoding="utf-8")
        return _pack(url, 200, body)

    if parsed.scheme not in {"http", "https"}:
        raise ToolError("scheme is not allowed")

    host = (parsed.hostname or "").lower()
    if parsed.scheme == "http" and host in LOCAL_HOSTS:
        pass
    elif parsed.scheme == "https" and host == PUBLIC_HOST and parsed.path == PUBLIC_PATH:
        pass
    else:
        raise ToolError("host is not allowed")

    own_client = client is None
    http = client or httpx.Client(timeout=8.0)
    try:
        response = http.get(url, follow_redirects=False)
    finally:
        if own_client:
            http.close()

    if 300 <= response.status_code < 400:
        raise ToolError("redirect is not followed")
    body = response.text[:MAX_BODY]
    return _pack(url, response.status_code, body)


def match_profile(text: str) -> dict:
    """Score vacancy text against the public remote-Python profile."""
    folded = (text or "").lower()
    rejected = [marker for marker in REJECT_MARKERS if marker in folded]
    has_python = "python" in folded
    remote = "remote" in folded or "удал" in folded
    written = "письмен" in folded or "без созвон" in folded
    if rejected:
        decision = "мимо"
    elif has_python and remote:
        decision = "в очередь"
    else:
        decision = "на проверку"
    return {
        "decision": decision,
        "python": has_python,
        "remote": remote,
        "written_spec": written,
        "rejected": rejected,
    }


def llm_note(text: str, *, api_key: str, client: httpx.Client) -> str:
    """One short comment from an OpenAI-compatible chat endpoint.

    The caller passes the key and the client. The returned text never includes the key.
    """
    if not api_key:
        raise ToolError("missing api key")
    response = client.post(
        "https://api.deepseek.com/chat/completions",
        headers={"Authorization": f"Bearer {api_key}"},
        json={
            "model": "deepseek-chat",
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "Ответь одной фразой по-русски: класть вакансию в очередь или нет. "
                        "Ключи, токены и ссылки не пиши."
                    ),
                },
                {"role": "user", "content": (text or "")[:1500]},
            ],
            "max_tokens": 80,
        },
    )
    response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"]
    note = str(content).strip().replace(api_key, "[redacted]")
    return note[:400]


def _pack(url: str, status: int, body: str) -> dict:
    keys: list[str] = []
    try:
        payload = json.loads(body)
    except json.JSONDecodeError:
        payload = None
    if isinstance(payload, dict):
        keys = [str(key) for key in list(payload)[:8]]
    return {
        "url": url,
        "status": status,
        "body": body,
        "bytes": len(body.encode("utf-8")),
        "keys": keys,
    }
