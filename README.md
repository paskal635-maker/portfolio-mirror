# Nickadrenalin — AI-first Fullstack / Vibe Coder

Публичная **витрина проектов** (не исходники).

> **Честно про опыт:** коммерческого найма нет. На витрине собственные проекты (pet и prod) и одно тестовое задание, собраны в Cursor с ручной проверкой секретов, доступов и логов. Метрики пользователей и точности AI не заявляются. Ищу удалённую полную занятость; связь — Telegram.

Собираю MVP end-to-end (бэк + фронт + деплой) с Cursor и LLM, с обязательной проверкой сгенерированного кода: fail-closed на деньгах/LIVE, тесты, security review.

| | |
|--|--|
| **Ник** | Nickadrenalin |
| **GitHub** | [paskal635-maker](https://github.com/paskal635-maker) |
| **Telegram** | [@Nickadrenalin](https://t.me/Nickadrenalin) |
| **Live** | [VibeBase / VibeHub → vibebase.vercel.app](https://vibebase.vercel.app) |

> **Исходники private.** По запросу рекрутера/компании: Zoom walkthrough, временный invite collaborator, или test task. Этот репозиторий намеренно **без** бизнес-логики, схем БД, промптов и секретов.

---

## Проекты за 30 секунд

| Проект | Что это | Live | Стек (названия) |
|--------|---------|------|-----------------|
| [**VibeBase / VibeHub**](./projects/vibebase.md) | Сайт услуг VibeHub + Telegram-бот заявок (начинался как каталог) | [Сайт](https://vibebase.vercel.app) | Next.js, React, TypeScript, Prisma, PostgreSQL, Docker, GitHub Actions, Vercel |
| [**Parser MSP**](./projects/parser-msp.md) | Письма → структура → МойСклад (SaaS) | — (по запросу) | Python, FastAPI, SQLAlchemy, PostgreSQL, Redis, React, Vite, Docker |
| [**TradeSystem**](./projects/trade-system.md) | Paper trading + AI agents + operator UI | Paper / local | Python, FastAPI, LangGraph, React, Vite, pytest, GitHub Actions |
| [**Jobfinder**](./projects/jobfinder.md) | Telegram-заказы → LLM-фильтр → личное DM | — (нет публичного URL) | Python, Telegram Bot API, DeepSeek, NiceGUI, SQLite, GitHub Actions, Playwright |
| [**Aether VPN**](./projects/aether-vpn.md) | VPN / zero-trust: daemon, desktop GUI, web UI | — (нет публичного URL) | Rust, Tauri, React, Docker, Prometheus, Grafana, WireGuard |
| [**Meshatter**](./projects/meshatter.md) | Локальный P2P-мессенджер | — (публичный URL не подтверждён) | libp2p, Vite, React, Docker |
| [**Levin_test**](./projects/levin-test.md) | Тестовое задание: отчёт NovaSkill, бот и таблица. Не клиентский заказ | [Отчёт](https://unique-clafoutis-950c81.netlify.app) | HTML, CSS, JavaScript, Netlify, Telegram Bot API, Google Sheets |

---

## Карточки

### 1. VibeBase / VibeHub
Репозиторий начинался как каталог vibe-проектов, а сейчас это публичный сайт VibeHub (услуги, прайс, портфолио, FAQ) и Telegram-бот заявок `@VibeBase_bbbot`.  
**Роль:** fullstack + деплой (Vercel + Railway) + UX.  
**AI-практика:** Cursor ускоряет сборку; секреты, доступы и логи проверяю вручную, находки аудита оформляю PR.  
**Сайт:** https://vibebase.vercel.app · **исходники private**

### 2. Parser MSP
Бизнес-MVP: почта → AI-извлечение полей → заказ во внешней системе + кабинет.  
**Роль:** fullstack + worker/infra + AI-extract.  
**AI-практика:** OpenAI structured extract + кэш/retry; коммиты с Cursor.  
**Исходники private** · walkthrough / test task по запросу

### 3. TradeSystem
Исследовательская торговая платформа: agents, гейты, operator UI; LIVE выключен по умолчанию.  
**Роль:** fullstack Python + UI + safety gates.  
**AI-практика:** LLM только advisory; ордера и лимиты — за детерминированными гейтами.  
**Исходники private** · paper demo / walkthrough по запросу

### 4. Jobfinder
Автопоиск фриланс-заказов в Telegram → LLM-проверка → личное DM с карточкой и черновиком отклика.  
**Роль:** Python automation + AI-filter + NiceGUI ops + Actions cron.  
**AI-практика:** DeepSeek скорит заказы и черновит отклик; отправка только владельцу (fail-closed).  
**Это мой рабочий инструмент (pet/prod): клиентов и метрик конверсии нет.** Аудит собственного кода: найдены токен в логах и повторные уведомления, исправления подготовлены, часть находок в бэклоге.  
**Нет публичного URL** · **исходники private** · walkthrough / invite по запросу

### 5. Aether VPN
Собственный VPN / zero-trust: daemon, desktop GUI, web UI, Docker/мониторинг.  
**Роль:** systems / security + UI + Docker.  
**AI-практика:** системный pet-проект; security-границы проверяются, коммерческий сервис не заявляется.  
**Нет публичного URL** · **исходники private** · SLA из внутреннего README не заявляем как прод-факты

### 6. Meshatter
Локальный P2P-мессенджер: React/Vite клиент и Docker relay.  
**Роль:** frontend + relay + деплой-скрипты.  
**AI-практика:** нишевый сетевой проект, не LLM-пайплайн.  
**Публичный URL не подтверждён** · **исходники private** · карточка по инвентарю портфолио

### 7. Levin_test
Тестовое задание: интерактивный отчёт NovaSkill «Отчёт коммерческому директору», Telegram-бот `@iloyou2026777_bot` и Google Таблица.  
**Роль:** Никита А. · отчёт, публикация без логина, бот и таблица.  
**AI-практика:** страница собрана с Cursor и проверена в браузере: период, воронка, штат и модалка рекомендации.  
**Это тестовое задание, не клиентский заказ и не коммерческий найм.** Цифры на карточке только с открытой страницы, клиентских метрик нет.  
**Отчёт:** https://unique-clafoutis-950c81.netlify.app · **бот:** https://t.me/iloyou2026777_bot · **таблица:** https://docs.google.com/spreadsheets/d/1Zp8tIdzPIRBfsF0uED5WqXnXPjGizYUo7IoU_ZqnO5U

---

## Как получить доступ глубже

1. **Этот репозиторий / витрина** — публично, без кода продуктов.  
2. **Живой сайт VibeHub** — без логина: https://vibebase.vercel.app  
3. **Zoom / screen share** — 15–20 мин walkthrough по проектам витрины. Живой отчёт Levin_test открывается без логина.  
4. **Invite collaborator** (read) на конкретный private репо — временно, под NDA/по запросу.  
5. **Test task** компании — предпочтительный формат «гипотеза → кликабельный результат».

---

## Что намеренно скрыто

- Исходный код приложений  
- Схемы БД, миграции, внутренние API-контракты  
- Промпты, ключи, `.env`, платежные/OAuth секреты  
- Детальная архитектура / adversarial surface trading-системы  

Стек указан **на уровне названий технологий** — достаточно для скрининга, недостаточно для копирования продукта.

---

HTML-карточки для клика с лендинга: [`projects/vibebase.html`](./projects/vibebase.html), [`projects/parser-msp.html`](./projects/parser-msp.html), [`projects/trade-system.html`](./projects/trade-system.html), [`projects/jobfinder.html`](./projects/jobfinder.html), [`projects/aether-vpn.html`](./projects/aether-vpn.html), [`projects/meshatter.html`](./projects/meshatter.html), [`projects/levin-test.html`](./projects/levin-test.html). Markdown-карточки сохранены.

Рабочие оболочки (локальный кликабельный демо-UI, не прод и не исходники): [`shells/vibebase.html`](./shells/vibebase.html), [`shells/parser-msp.html`](./shells/parser-msp.html), [`shells/trade-system.html`](./shells/trade-system.html), [`shells/jobfinder.html`](./shells/jobfinder.html), [`shells/aether-vpn.html`](./shells/aether-vpn.html), [`shells/meshatter.html`](./shells/meshatter.html). С лендинга — кнопка «Открыть оболочку». На карточках стоят реальные скриншоты: живой каталог VibeBase, живой отчёт Levin_test и кадры оболочек остальных проектов.

Демо-приложения: [`demos/pulseboard`](./demos/pulseboard/) — PulseBoard, тёмная демо-доска заказов на вымышленных данных (Vite, деплой на Vercel с root dir `demos/pulseboard`).

Пустые репозитории `tax-optimizer-frontend` / `tax-optimizer-backend` на витрину не выносим: кода нет.

Витрина для отклика: Fullstack (AI-first) и похожие роли.
