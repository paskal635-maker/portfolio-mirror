"""One LangGraph agent, two tools, a trace: task → steps → result.

The graph always decides with ``match_profile``. A DeepSeek note is appended
only when ``DEEPSEEK_API_KEY`` is set, and it does not override the rule.
"""

from __future__ import annotations

import argparse
import os
from typing import TypedDict

import httpx
from langgraph.graph import END, START, StateGraph

from tools import ToolError, http_get, llm_note, match_profile


class AgentState(TypedDict, total=False):
    task: str
    url: str
    api_key: str
    body: str
    steps: list[dict]
    profile: dict
    llm: str
    result: str


def build_graph(*, http_client: httpx.Client | None = None, llm_client: httpx.Client | None = None):
    """Compile the fetch → match → finish graph."""

    def fetch_node(state: AgentState) -> dict:
        url = state["url"]
        try:
            fetched = http_get(url, client=http_client)
        except (ToolError, httpx.HTTPError, OSError) as exc:
            observation = f"отказ: {type(exc).__name__}"
            if isinstance(exc, ToolError):
                observation = f"отказ: {exc}"
            step = {"tool": "http_get", "url": url, "observation": observation}
            return {"body": "", "steps": [step]}

        keys = ", ".join(fetched["keys"]) if fetched["keys"] else "—"
        observation = f"HTTP {fetched['status']}, {fetched['bytes']} байт, ключи: {keys}"
        step = {"tool": "http_get", "url": url, "observation": observation}
        return {"body": fetched["body"], "steps": [step]}

    def match_node(state: AgentState) -> dict:
        profile = match_profile(state.get("body") or "")
        rejected = ", ".join(profile["rejected"]) if profile["rejected"] else "нет"
        observation = (
            f"python={'да' if profile['python'] else 'нет'}, "
            f"remote={'да' if profile['remote'] else 'нет'}, "
            f"письменное ТЗ={'да' if profile['written_spec'] else 'нет'}, "
            f"исключения={rejected}"
        )
        step = {"tool": "match_profile", "observation": observation}
        steps = list(state.get("steps") or [])
        steps.append(step)
        return {"profile": profile, "steps": steps}

    def finish_node(state: AgentState) -> dict:
        profile = state.get("profile") or match_profile("")
        result = _result_line(profile)
        steps = list(state.get("steps") or [])
        llm_text = ""
        api_key = state.get("api_key") or ""
        if api_key and llm_client is not None:
            try:
                llm_text = llm_note(state.get("body") or "", api_key=api_key, client=llm_client)
                observation = llm_text or "пустой ответ"
            except (ToolError, httpx.HTTPError, KeyError, ValueError, TypeError) as exc:
                observation = f"пропущено: {type(exc).__name__}"
            steps.append({"tool": "llm_note", "observation": observation})
            if llm_text:
                result = f"{result} Заметка модели: {llm_text}"
        return {"steps": steps, "llm": llm_text, "result": result}

    graph = StateGraph(AgentState)
    graph.add_node("fetch", fetch_node)
    graph.add_node("match", match_node)
    graph.add_node("finish", finish_node)
    graph.add_edge(START, "fetch")
    graph.add_edge("fetch", "match")
    graph.add_edge("match", "finish")
    graph.add_edge("finish", END)
    return graph.compile()


def run_task(
    task: str,
    url: str = "fixture://vacancy.json",
    *,
    api_key: str | None = None,
    http_client: httpx.Client | None = None,
    llm_client: httpx.Client | None = None,
) -> dict:
    """Run the agent and return the trace plus the structured result."""
    key = api_key if api_key is not None else (os.environ.get("DEEPSEEK_API_KEY") or "")
    graph = build_graph(http_client=http_client, llm_client=llm_client)
    state = graph.invoke(
        {
            "task": task,
            "url": url,
            "api_key": key,
            "body": "",
            "steps": [],
            "result": "",
        }
    )
    trace = format_trace(state["task"], state["steps"], state["result"])
    return {
        "trace": trace,
        "result": state["result"],
        "steps": state["steps"],
        "profile": state.get("profile") or {},
    }


def format_trace(task: str, steps: list[dict], result: str) -> str:
    lines = ["ЗАДАЧА", task.strip(), ""]
    for index, step in enumerate(steps, start=1):
        lines.append(f"ШАГ {index} · {step['tool']}")
        if step.get("url"):
            lines.append(f"url: {step['url']}")
        if step.get("observation"):
            lines.append(f"наблюдение: {step['observation']}")
        lines.append("")
    lines.append("РЕЗУЛЬТАТ")
    lines.append(result.strip())
    lines.append("")
    return "\n".join(lines)


def _result_line(profile: dict) -> str:
    decision = profile.get("decision")
    if decision == "мимо":
        found = ", ".join(profile.get("rejected") or [])
        return f"Мимо. В тексте есть исключение: {found}. В очередь агент не кладёт."
    if decision == "в очередь":
        extra = ""
        if profile.get("written_spec"):
            extra = " В тексте есть письменное ТЗ."
        return (
            "В очередь. Есть Python и удалённый формат."
            + extra
            + " Отклик отправляет человек."
        )
    return "На проверку. В тексте нет одновременно Python и удалённого формата."


def main() -> None:
    parser = argparse.ArgumentParser(description="Прогон агента: задача → шаги → результат")
    parser.add_argument(
        "--url",
        default="fixture://vacancy.json",
        help="fixture://vacancy.json, http://127.0.0.1:порт/..., или https://httpbin.org/json",
    )
    parser.add_argument(
        "--task",
        default="Решить, класть ли вакансию в очередь отклика.",
    )
    args = parser.parse_args()
    outcome = run_task(args.task, args.url, api_key=os.environ.get("DEEPSEEK_API_KEY") or "")
    print(outcome["trace"], end="")


if __name__ == "__main__":
    main()
