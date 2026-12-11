"""The demo runs offline: fixture in, trace out, no API key."""

from __future__ import annotations

import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import httpx
import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from agent import build_graph, format_trace, run_task  # noqa: E402
from tools import ToolError, http_get, match_profile  # noqa: E402

TASK = "Решить, класть ли вакансию в очередь отклика."


def test_fixture_run_writes_task_steps_result():
    outcome = run_task(TASK, api_key="")
    trace = outcome["trace"]
    assert trace.startswith("ЗАДАЧА\n")
    assert "ШАГ 1 · http_get" in trace
    assert "fixture://vacancy.json" in trace
    assert "ШАГ 2 · match_profile" in trace
    assert "РЕЗУЛЬТАТ" in trace
    assert outcome["result"].startswith("В очередь.")
    assert "llm_note" not in trace
    assert outcome["profile"]["decision"] == "в очередь"


def test_bitrix_text_is_skipped():
    profile = match_profile("Доработать корпоративный сайт на Bitrix и обмен с 1С.")
    assert profile["decision"] == "мимо"
    assert "bitrix" in profile["rejected"]
    assert "1с" in profile["rejected"]


def test_http_get_refuses_unlisted_hosts():
    with pytest.raises(ToolError):
        http_get("https://example.com/vacancy")
    with pytest.raises(ToolError):
        http_get("http://169.254.169.254/latest/meta-data")
    with pytest.raises(ToolError):
        http_get("file:///etc/passwd")
    with pytest.raises(ToolError):
        http_get("http://user:secret@127.0.0.1/vacancy.json")


def test_http_get_reads_localhost():
    payload = {
        "title": "Python API worker",
        "schedule": "remote",
        "description": "Удалённая задача на Python, письменное ТЗ.",
    }
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):  # noqa: N802
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, fmt, *args):
            return

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        url = f"http://127.0.0.1:{server.server_address[1]}/vacancy.json"
        outcome = run_task(TASK, url, api_key="")
    finally:
        server.shutdown()
        thread.join(timeout=3)

    assert outcome["result"].startswith("В очередь.")
    assert "ШАГ 1 · http_get" in outcome["trace"]
    assert "HTTP 200" in outcome["trace"]


def test_llm_note_is_appended_and_key_stays_out_of_the_trace():
    secret = "demo-key-value"

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["Authorization"] == f"Bearer {secret}"
        assert secret.encode() not in request.content
        return httpx.Response(
            200,
            json={"choices": [{"message": {"content": f"Брать. {secret}"}}]},
        )

    transport = httpx.MockTransport(handler)
    with httpx.Client(transport=transport) as client:
        outcome = run_task(TASK, api_key=secret, llm_client=client)

    assert "ШАГ 3 · llm_note" in outcome["trace"]
    assert secret not in outcome["trace"]
    assert "[redacted]" in outcome["trace"]
    assert outcome["result"].startswith("В очередь.")


def test_graph_compiles():
    graph = build_graph()
    drawing = graph.get_graph()
    assert {"fetch", "match", "finish"} <= set(drawing.nodes)


def test_checked_in_trace_matches_fixture_run():
    expected = (ROOT / "examples" / "trace.txt").read_text(encoding="utf-8")
    outcome = run_task(TASK, api_key="")
    assert outcome["trace"] == expected


def test_trace_shape_is_stable():
    text = format_trace(
        "Задача",
        [{"tool": "http_get", "url": "fixture://vacancy.json", "observation": "HTTP 200"}],
        "В очередь.",
    )
    assert text == (
        "ЗАДАЧА\n"
        "Задача\n"
        "\n"
        "ШАГ 1 · http_get\n"
        "url: fixture://vacancy.json\n"
        "наблюдение: HTTP 200\n"
        "\n"
        "РЕЗУЛЬТАТ\n"
        "В очередь.\n"
    )
