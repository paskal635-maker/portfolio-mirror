# VibeBase / VibeHub

> Репозиторий `vibebase` начинался как каталог vibe-code проектов, а сейчас это публичный сайт VibeHub (услуги, прайс, портфолио, FAQ) и Telegram-бот для заявок `@VibeBase_bbbot`.

## Demo
- **Production (VibeHub):** https://vibebase.vercel.app  
- **Исходники:** private (`paskal635-maker/vibebase`) — по запросу walkthrough / invite

## Стек (названия)
Next.js · React · TypeScript · Prisma · PostgreSQL · Docker · GitHub Actions · Vercel / Neon · aiogram 3 (бот) · Railway

## Что на живом сайте
- Hero «Python-автоматизация и AI-агенты», CTA на оценку задачи и прямой контакт в Telegram `@Nickadrenalin`
- Услуги со сроками, прайс-ориентиры, портфолио (Jobfinder), FAQ и честный блок про отсутствие коммерческого стажа в найме
- Лендинг статичен (STATIC_ONLY): серверные `/api/*` закрыты, кроме health; кабинет и оплата отключены
- Бот: источники заявок через deep-link, лид-карточки с экранированием полей, статистика только владельцу

## Как проверял
Аудит кода и живого сайта: `npm audit` / `pip-audit`, сборка с пустым env, проверка мобильной вёрстки. Найдено: обрезанные цены на телефоне, устаревший Next.js, красный prod-монитор. По ним оформлены fix-PR.

![VibeHub live](../assets/vibehub-live.webp)

Первая версия продукта (каталог):

![VibeBase catalog v1](../assets/vibebase-demo.webp)

## Роль автора
Fullstack: лендинг и бот, CI/CD, деплой Vercel + Railway, безопасные defaults (статичный сайт, owner-gated бот) и compliance-tradeoff (без лишнего сбора ПДн).

## AI-практика (одна фраза)
Cursor ускоряет сборку; секреты, доступы и логи проверяю вручную, находки аудита оформляю PR. Это моё prod, а не клиентский заказ.

## Честность
- Сайт публичен; **репо остаётся private**.  
- Заявок и оплат от клиентов на момент публикации не заявляю; цены на сайте — ориентиры.  
- Оболочка «каталог» на витрине — первая версия продукта, а не нынешний сайт.
