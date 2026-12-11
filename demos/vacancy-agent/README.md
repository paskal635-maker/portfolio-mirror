# Vacancy agent

Один агент на LangGraph и два инструмента. Лог всегда в одном виде: **задача → шаги → результат**.

Решение принимает правило `match_profile`. Если в окружении есть `DEEPSEEK_API_KEY`, граф добавляет короткую заметку модели и **не меняет** решение правила. Ключ в лог не пишется. В репозитории ключа нет: пример ниже снят без него.

Инструменты:

| Инструмент | Что делает |
| --- | --- |
| `http_get` | `fixture://vacancy.json`, `http://127.0.0.1` / `localhost`, либо `https://httpbin.org/json`. Другой хост отклоняется до запроса. Редиректы не читаются |
| `match_profile` | Ищет Python, удалённый формат, письменное ТЗ и стоп-слова (1С, Bitrix, WordPress, Unity, React Native, Unreal) |

## Запуск

```bash
cd demos/vacancy-agent
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python agent.py
pytest -q
```

Свой URL, если это localhost или `https://httpbin.org/json`:

```bash
python agent.py --url http://127.0.0.1:8765/vacancy.json
```

## Пример лога

Прогон `python agent.py` на фикстуре, без ключа:

```text
ЗАДАЧА
Решить, класть ли вакансию в очередь отклика.

ШАГ 1 · http_get
url: fixture://vacancy.json
наблюдение: HTTP 200, 284 байт, ключи: title, schedule, description

ШАГ 2 · match_profile
наблюдение: python=да, remote=да, письменное ТЗ=да, исключения=нет

РЕЗУЛЬТАТ
В очередь. Есть Python и удалённый формат. В тексте есть письменное ТЗ. Отклик отправляет человек.
```

Тот же текст лежит в [`examples/trace.txt`](examples/trace.txt).

## Граф

`fetch` → `match` → `finish`. Узлы собраны через `langgraph.graph.StateGraph`. Тесты проверяют компиляцию графа, фикстуру, отказ чужому хосту, живой `127.0.0.1` и то, что ключ не попадает в трейс, если заметку модели подменить.

## Actions

Workflow `Tests` в корне репозитория ставит зависимости и запускает `pytest -q demos/vacancy-agent/tests`.

![Tests](https://github.com/paskal635-maker/portfolio-mirror/actions/workflows/tests.yml/badge.svg)
