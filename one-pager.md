# Паскаль Ель · Python / AI-автоматизация

Telegram: [@Nickadrenalin](https://t.me/Nickadrenalin)  
GitHub: [paskal635-maker](https://github.com/paskal635-maker)  
Витрина: [portfolio-mirror](https://github.com/paskal635-maker/portfolio-mirror)

Формат: 40–45 часов в неделю, remote, письменное ТЗ, мало созвонов, русский язык.

Беру автоматизацию на Python: агенты с инструментами, боты, парсеры, API, GitHub Actions, панели. Не берусь за позиции senior enterprise, ML-research с нуля, 1С, Bitrix, WordPress, mobile, Unity и за лидоген без кода.

## Текст в «О себе» на HH

```text
Делаю удалённую Python-автоматизацию: сбор данных, API, боты, AI-агенты с инструментами, панели и GitHub Actions.

Jobfinder — свой конвейер: источники → SQLite → фильтр DeepSeek → карточка в Telegram только мне. Панель NiceGUI на 127.0.0.1. Тесты в GitHub Actions на main зелёные (прогон #37, 8 декабря 2026).

Витрина: https://github.com/paskal635-maker/portfolio-mirror
Карточка Jobfinder: https://github.com/paskal635-maker/portfolio-mirror/blob/main/projects/jobfinder.md
Демо агента, задача → шаги → результат: https://github.com/paskal635-maker/portfolio-mirror/tree/main/demos/vacancy-agent

Формат: 40–45 ч/нед, remote, письменное ТЗ, минимум созвонов.
Telegram: @Nickadrenalin
```

## 1. Jobfinder

Сбор заказов и вакансий, фильтр, черновик отклика, личное сообщение владельцу. Панель для себя, cron в Actions. Автоотклика нет.

Стек: Python, aiogram, httpx, DeepSeek, NiceGUI, SQLite, pytest, GitHub Actions.

Проверено по коду и по API GitHub 11 декабря 2026: карточка в `notifier.format_card`, панель на `127.0.0.1` с вкладками Status / Orders / Secrets / Config / Logs, workflow Tests #37 на `main` — success (8 декабря 2026, 22:00 Екатеринбург). Ключи в витрину не входят. Карточка: [projects/jobfinder.md](projects/jobfinder.md).

## 2. Vacancy agent

Публичный пример под вакансии AI-agent: один граф LangGraph, инструменты `http_get` и `match_profile`, лог «задача → шаги → результат». Чужой URL отклоняется до запроса. Заметка DeepSeek включается только ключом из окружения и решение правила не подменяет.

Стек: Python, LangGraph, httpx, pytest, GitHub Actions.

Проверено локальным `pytest`: 8 passed, прогон фикстуры напечатал два шага и результат «В очередь». Код: [demos/vacancy-agent](demos/vacancy-agent/README.md).

## 3. TradeSystem

Paper-trading и operator UI. На публичной карточке: Python, FastAPI, LangGraph, React, pytest, GitHub Actions. Модель там advisory: исполнение и лимиты стоят за гейтами, LIVE по умолчанию выключен.

Стек по карточке: Python, FastAPI, LangGraph, React, Vite, pytest, GitHub Actions.

В этот заход исходники не открывались — они private. Формулировки выше взяты из [projects/trade-system.md](projects/trade-system.md), без деталей стратегий и промптов.
