# PulseBoard — демо-доска заказов

**Демо / демо-данные.** Интерфейс-прототип «живой» доски заказов и лидов в тёмной теме. Все карточки, бюджеты и клиенты вымышлены и генерируются в браузере; это не реальные лиды и не коммерческий сервис. Собрано с помощью Cursor.

Названия площадок (FL.ru, Kwork, HH) — только подписи стиля карточек; проект с ними не связан.

## Что внутри

- карточки заказов в духе бирж фриланса, новая карточка появляется примерно раз в 6,5 с (лента ставится на паузу);
- фильтры по источнику, грейду (S / M / L / XL) и статусу;
- CTA «Оценить задачу» → <https://t.me/VibeBase_bbbot?start=site_hero>;
- шрифты Unbounded / Onest / JetBrains Mono подключены через `@fontsource` (без внешних CDN), поддерживается `prefers-reduced-motion`.

Стек: Vite + vanilla JS, без бэкенда и без внешних API.

## Запуск

```bash
cd demos/pulseboard
npm install
npm run dev      # http://localhost:5173
npm run build    # статический вывод в dist/
npm run preview
```

## Деплой на Vercel

1. New Project → импортировать `paskal635-maker/portfolio-mirror`.
2. **Root Directory:** `demos/pulseboard`.
3. Framework Preset — Vite (подхватывается из `vercel.json`): install `npm install`, build `npm run build`, output `dist`.
4. Deploy. Переменные окружения не нужны.
