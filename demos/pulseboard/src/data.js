export const SOURCES = [
  { id: "fl", label: "FL.ru", kind: "Заказ" },
  { id: "kwork", label: "Kwork", kind: "Проект" },
  { id: "hh", label: "HH", kind: "Вакансия" },
];

export const GRADES = ["S", "M", "L", "XL"];

export const STATUSES = [
  { id: "new", label: "Новый" },
  { id: "scored", label: "Оценён" },
  { id: "replied", label: "Отклик отправлен" },
  { id: "progress", label: "В работе" },
];

const TASKS = [
  { t: "Лендинг для студии йоги с записью на занятия", tags: ["Вёрстка", "Tilda"], g: "S", b: [8000, 15000] },
  { t: "Бот-напоминалка для записи к мастеру маникюра", tags: ["Telegram", "Python"], g: "S", b: [10000, 20000] },
  { t: "Парсер цен конкурентов в Google Sheets", tags: ["Python", "Sheets"], g: "M", b: [15000, 30000] },
  { t: "Интеграция формы заявок с amoCRM", tags: ["amoCRM", "Webhooks"], g: "M", b: [12000, 25000] },
  { t: "Админка склада для небольшого интернет-магазина", tags: ["React", "REST API"], g: "L", b: [60000, 110000] },
  { t: "Личный кабинет клиента с оплатой подписки", tags: ["Next.js", "Платежи"], g: "L", b: [90000, 160000] },
  { t: "MVP маркетплейса услуг: каталог, чат, отзывы", tags: ["Fullstack", "PostgreSQL"], g: "XL", b: [220000, 400000] },
  { t: "Мобильное PWA для курьерской службы", tags: ["PWA", "Карты"], g: "XL", b: [180000, 320000] },
  { t: "Доработка API: выгрузка заказов в 1С", tags: ["API", "1С"], g: "M", b: [20000, 40000] },
  { t: "Дашборд продаж для отдела розницы", tags: ["Charts", "SQL"], g: "L", b: [55000, 95000] },
  { t: "Правки вёрстки: адаптив под планшеты", tags: ["CSS", "Адаптив"], g: "S", b: [4000, 9000] },
  { t: "Telegram-бот приёма заявок с модерацией", tags: ["Telegram", "Node.js"], g: "M", b: [18000, 35000] },
  { t: "Fullstack-разработчик в продуктовую команду (удалёнка)", tags: ["TypeScript", "React"], g: "XL", b: [250000, 350000], hhOnly: true },
  { t: "Frontend-разработчик, витрина B2B-портала", tags: ["React", "Vite"], g: "L", b: [200000, 280000], hhOnly: true },
  { t: "Скрипт синхронизации остатков с маркетплейсом", tags: ["Python", "Cron"], g: "M", b: [14000, 28000] },
  { t: "Одностраничник для мероприятия с таймером и формой", tags: ["Вёрстка", "JS"], g: "S", b: [6000, 12000] },
];

const CLIENTS = [
  "Студия «Лотос»", "ИП Громов", "ООО «Северный ветер»", "Кофейня «Зерно»",
  "Мастерская «Верста»", "ИП Мельникова", "Бюро «Сетка»", "ООО «Тихий порт»",
  "Клиника «Норд-Мед»", "Магазин «Полка»",
];

const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const round = (n, s) => Math.round(n / s) * s;

let seq = 1000;

export function makeLead(ageMin = 0, forceStatus) {
  const task = pick(TASKS);
  const source = task.hhOnly ? SOURCES[2] : pick(SOURCES.slice(0, 2).concat(Math.random() < 0.4 ? [SOURCES[2]] : []));
  const budget = round(rnd(task.b[0], task.b[1]), 1000);
  const status =
    forceStatus ??
    (ageMin < 8 ? "new" : pick(["new", "scored", "scored", "replied", "progress"]));
  return {
    id: ++seq,
    task: task.t,
    tags: task.tags,
    grade: task.g,
    budget,
    source,
    client: pick(CLIENTS),
    responses: rnd(0, source.id === "hh" ? 40 : 14),
    status,
    createdAt: Date.now() - ageMin * 60_000,
  };
}

export function seedLeads(n = 12) {
  const ages = Array.from({ length: n }, (_, i) => rnd(i * 6, i * 6 + 8)).sort((a, b) => a - b);
  return ages.map((a, i) => makeLead(a, i === 0 ? "new" : undefined));
}
