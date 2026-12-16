/* SignalDesk demo data. Everything here is fictional: no real channels, people, clients or budgets. */
(function () {
  const CHANNELS = [
    { id: "leads", name: "#leads-py", hue: 78 },
    { id: "bots", name: "#tg-bots", hue: 199 },
    { id: "ops", name: "#ops-watch", hue: 28 },
    { id: "money", name: "#billing", hue: 152 },
    { id: "inbox", name: "#inbox", hue: 268 },
  ];

  const TEMPLATES = [
    { ch: "leads", from: "Order Radar", title: "Парсер объявлений в Google Sheets", body: "Нужен скрипт на Python: раз в час собирает объявления по 3 запросам и дописывает строки в Google Sheets без дублей.\n\nСрок: 5 дней. Доступ к таблице выдадим после старта.", tags: ["python", "parsing"], budget: "35 000 ₽", score: 86, verdict: "Типовая задача, чёткое ТЗ, срок реалистичный. Уточнить частоту и источники." },
    { ch: "leads", from: "Order Radar", title: "FastAPI бэкенд для мини-CRM", body: "Небольшая CRM для салона: клиенты, записи, напоминания. Нужны REST API, авторизация и Docker-образ. Фронт делает другой подрядчик.", tags: ["fastapi", "docker"], budget: "90 000 ₽", score: 92, verdict: "Хорошее совпадение по стеку. Риск: размытая граница ответственности с фронтом." },
    { ch: "leads", from: "Order Radar", title: "Доработать скрипт на aiogram", body: "Бот отваливается при пересылке медиа. Исходники есть, нужен человек, который починит и добавит логирование. Платим почасово.", tags: ["aiogram", "bugfix"], budget: "1 800 ₽/ч", score: 71, verdict: "Багфикс без ТЗ. Согласовать лимит часов до старта." },
    { ch: "leads", from: "Order Radar", title: "Excel → веб-отчёт", body: "Есть ежемесячный Excel с продажами, хотим дашборд в браузере с фильтрами и выгрузкой в PDF. Данные чувствительные, NDA обязателен.", tags: ["react", "reports"], budget: "60 000 ₽", score: 64, verdict: "Скоуп растёт: PDF и NDA. Нужна оценка в этапах." },
    { ch: "leads", from: "Order Radar", title: "Срочно: интеграция с API доставки", body: "Нужно за 2 дня подключить расчёт стоимости доставки в интернет-магазин. Документация API есть, пример ответа приложим.", tags: ["api", "urgent"], budget: "20 000 ₽", score: 48, verdict: "Срочно и дёшево. Низкий приоритет, если нет окна на ближайшие два дня." },
    { ch: "leads", from: "Order Radar", title: "Скрейпер цен конкурентов", body: "Ежедневный сбор цен по 400 SKU с четырёх сайтов, сравнение с нашим прайсом и письмо на почту. Антибот-защита на двух сайтах.", tags: ["python", "playwright"], budget: "70 000 ₽", score: 83, verdict: "Подходит. Антибот на двух сайтах — заложить буфер и согласовать прокси." },
    { ch: "bots", from: "Bot Forge", title: "Бот записи на услуги с оплатой", body: "Бот для барбершопа: выбор мастера, слота, предоплата через ЮKassa. Админ-панель в Telegram для мастеров.", tags: ["aiogram", "payments"], budget: "55 000 ₽", score: 88, verdict: "Платёжный контур — отдельная проверка. Остальное стандартно." },
    { ch: "bots", from: "Bot Forge", title: "Бот-квиз для вебинара", body: "20 вопросов, подсчёт баллов, выдача промокода. Нужна выгрузка результатов в CSV и рассылка победителям.", tags: ["bot", "csv"], budget: "18 000 ₽", score: 59, verdict: "Просто и быстро, но бюджет скромный. Можно взять как заполнение окна." },
    { ch: "bots", from: "Bot Forge", title: "Миграция бота с pyTelegramBotAPI на aiogram 3", body: "Около 40 хендлеров, FSM, inline-клавиатуры. Нужны тесты на ключевые сценарии, чтобы миграция не сломала поведение.", tags: ["aiogram", "refactor"], budget: "45 000 ₽", score: 77, verdict: "Рефакторинг с тестами — наш формат. Запросить доступ к репозиторию заранее." },
    { ch: "bots", from: "Bot Forge", title: "AI-ассистент поддержки в Telegram", body: "Бот отвечает по базе знаний (PDF + FAQ), при низкой уверенности передаёт диалог оператору. Нужен лог всех ответов.", tags: ["llm", "rag"], budget: "120 000 ₽", score: 94, verdict: "Сильное совпадение. Ключевое: обязательный handoff оператору и лог ответов." },
    { ch: "bots", from: "Bot Forge", title: "Рассылка по подписчикам из CRM", body: "Нужен сервис, который по расписанию берёт сегмент из CRM и рассылает сообщения с учётом лимитов Telegram.", tags: ["bot", "crm"], budget: "40 000 ₽", score: 66, verdict: "Следить за лимитами и отписками. CRM — какая именно, не указано." },
    { ch: "ops", from: "Uptime Scout", title: "Сборка main красная 3 запуска подряд", body: "workflow `ci` падает на шаге `pytest`: 2 теста в модуле фильтрации таймаутят. Последний зелёный коммит — 6 часов назад.", tags: ["ci", "tests"], budget: "—", score: 80, verdict: "Похоже на флак из-за сети. Сначала перезапуск, потом изолировать тесты." },
    { ch: "ops", from: "Uptime Scout", title: "Cron-задача не отработала в 07:00", body: "Утренний прогон не стартовал, лог пустой. Предположительно, лимит минут у раннера или сбой планировщика.", tags: ["cron", "scheduler"], budget: "—", score: 74, verdict: "Проверить квоту и расписание. Добавить alert на «нет запуска за 2 часа»." },
    { ch: "ops", from: "Uptime Scout", title: "Время ответа API выросло до 1.4 с", body: "p95 за последний час: 1.4 с вместо обычных 300 мс. Рост совпал с релизом. Ошибок 5xx нет.", tags: ["latency", "api"], budget: "—", score: 69, verdict: "Рост после релиза — сравнить диффы, проверить N+1 и индекс." },
    { ch: "ops", from: "Uptime Scout", title: "Сертификат истекает через 9 дней", body: "Домен demo.example.test. Автопродление выключено. Нужно перевыпустить и включить напоминание.", tags: ["tls", "maintenance"], budget: "—", score: 55, verdict: "Рутина, но с жёстким сроком. Поставить в план на этой неделе." },
    { ch: "ops", from: "Uptime Scout", title: "Рост ошибок 429 от внешнего API", body: "Провайдер начал отвечать 429 в пиковые часы. Нужны backoff с jitter и очередь запросов.", tags: ["retry", "rate-limit"], budget: "—", score: 82, verdict: "Решается backoff и очередью. Добавить метрику отказов." },
    { ch: "money", from: "Billing Bell", title: "Счёт №0412 просрочен на 3 дня", body: "Клиент «Тест-Студия» не оплатил этап 2. Напоминание уже отправляли. Нужно решить: продолжать работу или поставить паузу.", tags: ["invoice", "client"], budget: "42 000 ₽", score: 61, verdict: "Решение по паузе — за вами. Вежливое второе напоминание уже готово." },
    { ch: "money", from: "Billing Bell", title: "Поступила предоплата 50%", body: "По заказу «Бот записи» пришла предоплата. Можно стартовать, акт и договор подписаны.", tags: ["payment", "start"], budget: "27 500 ₽", score: 90, verdict: "Условия выполнены, можно брать в работу." },
    { ch: "money", from: "Billing Bell", title: "Расходы на LLM за неделю выше плана", body: "Токены за неделю: 3.2× от недельного бюджета. Основной источник — один бот с длинным системным промптом.", tags: ["llm", "cost"], budget: "—", score: 72, verdict: "Сократить промпт и включить кэш. Поставить дневной лимит." },
    { ch: "inbox", from: "Inbox Sorter", title: "Рекрутер ждёт ответ по тестовому", body: "Компания ждёт результат тестового задания до пятницы. Репозиторий с решением готов, нужно написать сопроводительное сообщение.", tags: ["job", "followup"], budget: "—", score: 85, verdict: "Дедлайн в пятницу. Подготовить короткий walkthrough." },
    { ch: "inbox", from: "Inbox Sorter", title: "Предложение на 40 часов в неделю", body: "Стартап предлагает полную занятость на удалёнке. Стек: Python, React. Просят созвон в ближайшие дни.", tags: ["job", "remote"], budget: "по итогам", score: 78, verdict: "Интересно. Уточнить формат работы и ожидания по AI-практикам." },
    { ch: "inbox", from: "Inbox Sorter", title: "Вопрос по старому проекту", body: "Бывший заказчик спрашивает, можно ли вернуть доступ к админке. Контракт закрыт, поддержка не оговорена.", tags: ["support", "legacy"], budget: "—", score: 33, verdict: "Вне контракта. Ответить шаблоном и предложить платную поддержку." },
    { ch: "inbox", from: "Inbox Sorter", title: "Приглашение на демо-день комьюнити", body: "Онлайн, 20 минут на показ проекта. Формат: экран + вопросы. Дата — через две недели.", tags: ["event", "demo"], budget: "—", score: 58, verdict: "Полезно для охвата. Подготовить 5-минутную версию SignalDesk." },
  ];

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function build() {
    const rand = rng(20261216);
    const DAYS = 14;
    const items = [];
    let n = 0;
    for (let pass = 0; pass < 2; pass++) {
      TEMPLATES.forEach((t, idx) => {
        if (pass === 1 && idx % 2 === 1) return;
        n += 1;
        const dayBias = Math.pow(rand(), pass === 0 ? 1.6 : 1.1);
        const ago = Math.max(3, Math.floor(dayBias * DAYS * 1440 * (pass === 0 ? 0.9 : 1)) + Math.floor(rand() * 90));
        const r = rand();
        const ageDays = ago / 1440;
        let status = "new";
        if (ageDays > 6) status = r < 0.82 ? "done" : r < 0.92 ? "postponed" : "planned";
        else if (ageDays > 2) status = r < 0.45 ? "done" : r < 0.7 ? "planned" : r < 0.85 ? "postponed" : "new";
        else if (ageDays > 0.5) status = r < 0.55 ? "new" : r < 0.8 ? "planned" : r < 0.9 ? "postponed" : "done";
        const jitter = Math.round((rand() - 0.5) * 16);
        const prefix = pass === 1 ? "Повтор: " : "";
        items.push({
          id: "SD-" + String(1000 + n),
          ch: t.ch,
          from: t.from,
          title: prefix + t.title,
          body: t.body,
          tags: t.tags,
          budget: t.budget,
          score: Math.max(8, Math.min(99, t.score + jitter)),
          verdict: t.verdict,
          ago,
          status,
        });
      });
    }
    items.sort((a, b) => a.ago - b.ago);
    return items;
  }

  window.SIGNALDESK_DATA = { CHANNELS, ALERTS: build(), DAYS: 14 };
})();
