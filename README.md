# Никита Ажгибесов — AI-first Fullstack / Vibe Coder

Публичная **витрина проектов** (не исходники).

Собираю MVP end-to-end (бэк + фронт + деплой) с Cursor и LLM, с обязательной проверкой сгенерированного кода: fail-closed на деньгах/LIVE, тесты, security review.

| | |
|--|--|
| **ФИО** | Ажгибесов Никита Игоревич |
| **GitHub** | [paskal635-maker](https://github.com/paskal635-maker) |
| **Телефон** | +79920078448 |
| **Live demo** | [VibeBase → vibehub-topaz.vercel.app](https://vibehub-topaz.vercel.app) |

> **Исходники продуктов private.** По запросу рекрутера: Zoom walkthrough, временный invite collaborator или test task. В витрине нет ключей, allow-list чатов и промптов. Схема Jobfinder и учебный агент ниже — публичные.

## Ссылки для отклика

Короткий текст для поля «О себе» лежит в [one-pager.md](./one-pager.md). Три адреса:

| Куда | URL |
| --- | --- |
| Витрина | https://github.com/paskal635-maker/portfolio-mirror |
| Jobfinder: архитектура, схема панели, пример карточки | https://github.com/paskal635-maker/portfolio-mirror/blob/main/projects/jobfinder.md |
| Агент: задача → шаги → результат | https://github.com/paskal635-maker/portfolio-mirror/tree/main/demos/vacancy-agent |

Telegram: [@Nickadrenalin](https://t.me/Nickadrenalin). Формат: 40–45 ч/нед, remote, письменное ТЗ, мало созвонов.

![Tests](https://github.com/paskal635-maker/portfolio-mirror/actions/workflows/tests.yml/badge.svg)

---

## Проекты за 30 секунд

| Проект | Что это | Live | Стек (названия) |
|--------|---------|------|-----------------|
| [**VibeBase**](./projects/vibebase.md) | Каталог vibe/AI-проектов | [Demo](https://vibehub-topaz.vercel.app) | Next.js, React, TypeScript, Prisma, PostgreSQL, Docker, GitHub Actions, Vercel |
| [**Parser MSP**](./projects/parser-msp.md) | Письма → структура → МойСклад (SaaS) | — (по запросу) | Python, FastAPI, SQLAlchemy, PostgreSQL, Redis, React, Vite, Docker |
| [**TradeSystem**](./projects/trade-system.md) | Paper trading + AI agents + operator UI | Paper / local | Python, FastAPI, LangGraph, React, Vite, pytest, GitHub Actions |
| [**Jobfinder**](./projects/jobfinder.md) | Источники → SQLite → DeepSeek → DM владельцу | схема панели, панель на 127.0.0.1 | Python, aiogram, DeepSeek, NiceGUI, SQLite, pytest, GitHub Actions |
| [**Vacancy agent**](./demos/vacancy-agent/README.md) | 1 граф LangGraph, 2 tool, лог шагов | код в этом репозитории | Python, LangGraph, httpx, pytest, GitHub Actions |

---

## Карточки

### 1. VibeBase
Каталог vibe-code / AI-проектов с поиском, фильтрами и production-деплоем.  
**Роль:** fullstack + деплой + UX.  
**AI-практика:** продукт про vibe coding; CI/security/compliance доведены end-to-end.  
**Demo:** https://vibehub-topaz.vercel.app · **исходники private**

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
Источники → SQLite → фильтр DeepSeek → карточка в Telegram только владельцу. Отклик отправляет человек.  
**Роль:** Python-автоматизация, LLM-фильтр, NiceGUI на localhost, cron в Actions.  
**AI-практика:** модель пишет оценку и черновик; отправка разрешена только владельцу.  
**Панель:** `127.0.0.1`. **Исходники private.** Карточка для рекрутера: [projects/jobfinder.md](./projects/jobfinder.md).

### 5. Vacancy agent
Учебный агент в этом репозитории: LangGraph, `http_get` + `match_profile`, лог «задача → шаги → результат». Ключ для заметки модели не нужен, чтобы прогнать пример.  
**Код:** [demos/vacancy-agent](./demos/vacancy-agent/README.md).

---

## Как получить доступ глубже

1. **Этот репозиторий / витрина** — публично, без кода продуктов.  
2. **Live demo VibeBase** — без логина: https://vibehub-topaz.vercel.app  
3. **Zoom / screen share** — 15–20 мин walkthrough по любому из четырёх.  
4. **Invite collaborator** (read) на конкретный private репо — временно, под NDA/по запросу.  
5. **Test task** компании — предпочтительный формат «гипотеза → кликабельный результат».

---

## Что намеренно скрыто

- Исходный код приложений  
- Схемы БД, миграции, внутренние API-контракты  
- Промпты, ключи, `.env`, платежные/OAuth секреты  
- Детальная архитектура и поверхность TradeSystem  
- Схема конвейера Jobfinder опубликована отдельно: [projects/jobfinder.md](./projects/jobfinder.md)  

Стек указан **на уровне названий технологий** — достаточно для скрининга, недостаточно для копирования продукта.

---

Витрина для отклика: Fullstack (AI-first) и похожие роли.
