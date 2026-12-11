# Никита Ажгибесов — Jobfinder

Автопоиск фриланс-заказов: площадка → словарь и LLM → **личное сообщение только владельцу** с карточкой и черновиком отклика. На площадку бот не пишет. Отклик отправляет человек.

Исходники private. Рекрутеру хватает трёх публичных ссылок.

| | |
|--|--|
| Витрина | https://github.com/paskal635-maker/portfolio-mirror |
| Карточка: архитектура, схема NiceGUI, пример DM | https://github.com/paskal635-maker/portfolio-mirror/blob/main/projects/jobfinder.md |
| Демо агента (синтетический заказ, без сети) | https://github.com/paskal635-maker/portfolio-mirror/tree/main/demos/vacancy-agent |

Пока витрина не в `main`, те же файлы на ветке:

- Карточка: https://github.com/paskal635-maker/portfolio-mirror/blob/cursor/hh-portfolio-layer-14db/projects/jobfinder.md
- Демо: https://github.com/paskal635-maker/portfolio-mirror/tree/cursor/hh-portfolio-layer-14db/demos/vacancy-agent
- One-pager: https://github.com/paskal635-maker/portfolio-mirror/blob/cursor/hh-portfolio-layer-14db/one-pager.md

## Что это за система

- **Сбор** по расписанию GitHub Actions, без своего сервера.
- **Фильтр** до модели: allow-list и словарь. Пустой список чатов — отказ.
- **DeepSeek** оценивает соответствие профилю и пишет черновик. Модель не исполняет отклик.
- **Доставка** — HTML-карточка в личку владельца: заголовок, сложность, бюджет, источник, ссылка, черновик.
- **Панель NiceGUI** только на `127.0.0.1`: статус, заказы, конфиг, логи. Секреты в публичную витрину не входят.

Стек названиями: Python, Telegram Bot API, DeepSeek, NiceGUI, SQLite, GitHub Actions, Playwright, pytest. Опционально официальный API HH.ru и браузерные источники.

## Остальные проекты витрины

[VibeBase](./projects/vibebase.md) — каталог, [live demo](https://vibehub-topaz.vercel.app).  
[Parser MSP](./projects/parser-msp.md) — письма → структура → внешний заказ.  
[TradeSystem](./projects/trade-system.md) — paper trading, LLM только advisory.

## Контакт

Ажгибесов Никита Игоревич · +79920078448 · https://github.com/paskal635-maker

Глубже: Zoom walkthrough, временный invite на private-репо или test task. В витрине нет промптов, ключей, списка чатов и схем БД.
