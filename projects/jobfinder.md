# Jobfinder

> Автопоиск фриланс-заказов в Telegram (и опциональных площадках) → LLM-проверка → личное DM с карточкой и черновиком отклика.

## Demo
- **Live URL:** нет публичного URL (*локальная NiceGUI-панель + GitHub Actions cron*)  
- **Исходники:** private (`paskal635-maker/jobfinder`) — walkthrough / invite по запросу

## Стек (названия)
Python · Telegram Bot API · DeepSeek · NiceGUI · SQLite · GitHub Actions · Playwright · pytest · httpx

## UI (описание без исходников)
- Collector по расписанию: allow-list чатов → словарь/фильтр → LLM → SQLite  
- Notifier шлёт карточки **только** владельцу; отклик пользователь отправляет вручную  
- Локальная NiceGUI-панель: статус, заказы, секреты/config, логи DRY_RUN HEALTH

## Роль автора
Python automation + AI-filter + ops: collector/notifier, guardrails, Actions cron, локальная панель.

## AI-практика (одна фраза)
DeepSeek скорит заказы и черновит отклик; отправка только владельцу, DRY_RUN fail-closed и owner-only guardrails.

## Как проверял
- Fail-closed: уведомления только владельцу, DRY_RUN перед боевым запуском, soft-fail без токенов.
- Аудит собственного кода (декабрь 2026): токен бота в логах httpx и повторные уведомления по старым заказам; для них подготовлены исправления (redaction, более длинный срок дедупликации). Часть находок осталась в бэклоге.

## Честность
- Это мой рабочий инструмент (pet/prod), клиентов и метрик конверсии нет.
- Публичного demo URL **нет** — прогон через private Actions / локальную панель.  
- Репо остаётся **private** (чаты, секреты и логи не для public).  
- Бот не пишет от имени пользователя сторонним людям.
