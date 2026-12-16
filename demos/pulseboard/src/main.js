import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./style.css";
import { SOURCES, GRADES, STATUSES, makeLead, seedLeads } from "./data.js";

const BOT_URL = "https://t.me/VibeBase_bbbot?start=site_hero";
const MAX_CARDS = 30;
const FEED_MS = 6500;

const state = {
  leads: seedLeads(12),
  source: "all",
  grade: "all",
  status: "all",
  paused: false,
};

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const fmtRub = (n) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";

function ago(ts) {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "только что";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} мин назад`;
  const h = Math.floor(m / 60);
  return `${h} ч назад`;
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

function buildSeg(root, items, key) {
  root.replaceChildren();
  items.forEach(({ id, label }) => {
    const b = el("button", "opt", label);
    b.type = "button";
    b.dataset.v = id;
    b.setAttribute("aria-pressed", String(state[key] === id));
    b.addEventListener("click", () => {
      state[key] = id;
      root.querySelectorAll(".opt").forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.v === id)));
      renderBoard(true);
    });
    root.append(b);
  });
}

function matches(l) {
  return (
    (state.source === "all" || l.source.id === state.source) &&
    (state.grade === "all" || l.grade === state.grade) &&
    (state.status === "all" || l.status === state.status)
  );
}

function statusLabel(id) {
  return STATUSES.find((s) => s.id === id).label;
}

function card(l, isNew) {
  const a = el("article", `lead lead--${l.grade}${isNew ? " lead--enter" : ""}`);
  a.dataset.id = l.id;
  a.style.setProperty("--d", "0ms");

  const head = el("div", "lead__head");
  head.append(el("span", `src src--${l.source.id}`, l.source.label));
  head.append(el("span", "kind", l.source.kind));
  head.append(el("span", "demo-tag", "демо"));
  const time = el("time", "when", ago(l.createdAt));
  time.dataset.ts = l.createdAt;
  head.append(time);

  const body = el("div", "lead__body");
  const g = el("div", `g g--${l.grade}`, l.grade);
  g.title = "Грейд задачи (демо-шкала)";
  const txt = el("div", "lead__txt");
  txt.append(el("h3", null, l.task));
  txt.append(el("p", "client", l.client));
  body.append(g, txt);

  const tags = el("ul", "tags");
  l.tags.forEach((t) => tags.append(el("li", null, t)));

  const foot = el("div", "lead__foot");
  const money = el("div", "money");
  money.append(el("span", "money__v", fmtRub(l.budget)));
  money.append(el("span", "money__l", `${l.responses} ${plural(l.responses, "отклик", "отклика", "откликов")}`));
  const chip = el("span", `chip chip--${l.status}`, statusLabel(l.status));
  foot.append(money, chip);

  const go = el("a", "lead__cta", "Оценить задачу");
  go.href = BOT_URL;
  go.target = "_blank";
  go.rel = "noopener noreferrer";

  a.append(head, body, tags, foot, go);
  return a;
}

function renderStats() {
  const root = $("stats");
  root.replaceChildren();
  const all = state.leads;
  const avg = Math.round(all.reduce((s, l) => s + l.budget, 0) / Math.max(1, all.length));
  const items = [
    ["На доске", String(all.length), "демо-карточек"],
    ["Новых", String(all.filter((l) => l.status === "new").length), "ждут оценки"],
    ["Крупных (L/XL)", String(all.filter((l) => l.grade === "L" || l.grade === "XL").length), "по демо-грейду"],
    ["Средний бюджет", fmtRub(avg), "вымышленный"],
  ];
  items.forEach(([k, v, s]) => {
    const c = el("div", "stat");
    c.append(el("span", "stat__k", k), el("strong", "stat__v", v), el("span", "stat__s", s));
    root.append(c);
  });
}

function renderBoard(animate = false) {
  const board = $("board");
  const list = state.leads.filter(matches);
  $("count").textContent = `Показано ${list.length} из ${state.leads.length} · демо-данные`;
  board.replaceChildren();
  if (!list.length) {
    board.append(el("p", "empty", "Под эти фильтры демо-карточек нет. Сбросьте фильтр или дождитесь новой."));
    return;
  }
  list.forEach((l, i) => {
    const c = card(l, animate);
    c.style.setProperty("--d", `${Math.min(i, 8) * 45}ms`);
    board.append(c);
  });
  renderStats();
}

function pushLead() {
  if (state.paused) return;
  const lead = makeLead(0, "new");
  state.leads.unshift(lead);
  if (state.leads.length > MAX_CARDS) state.leads.length = MAX_CARDS;
  if (Math.random() < 0.5) {
    const old = state.leads.slice(3).find((l) => l.status === "new");
    if (old) old.status = "scored";
  }
  const board = $("board");
  if (matches(lead)) {
    const empty = board.querySelector(".empty");
    if (empty) { renderBoard(); return; }
    board.prepend(card(lead, true));
    while (board.children.length > MAX_CARDS) board.lastElementChild.remove();
    const shown = state.leads.filter(matches).length;
    $("count").textContent = `Показано ${shown} из ${state.leads.length} · демо-данные`;
  }
  renderStats();
  flashLive();
}

function flashLive() {
  const s = $("live-state");
  s.classList.remove("live--blip");
  void s.offsetWidth;
  s.classList.add("live--blip");
}

function tickTimes() {
  document.querySelectorAll("time.when").forEach((t) => {
    t.textContent = ago(Number(t.dataset.ts));
  });
}

function init() {
  buildSeg($("f-source"), [{ id: "all", label: "Все" }, ...SOURCES], "source");
  buildSeg($("f-grade"), [{ id: "all", label: "Все" }, ...GRADES.map((g) => ({ id: g, label: g }))], "grade");
  buildSeg($("f-status"), [{ id: "all", label: "Все" }, ...STATUSES], "status");

  $("toggle-live").addEventListener("click", (e) => {
    state.paused = !state.paused;
    e.currentTarget.setAttribute("aria-pressed", String(state.paused));
    e.currentTarget.textContent = state.paused ? "Продолжить ленту" : "Пауза ленты";
    $("live-label").textContent = state.paused ? "пауза · демо" : "эфир · демо";
    $("live-state").classList.toggle("live--off", state.paused);
  });

  renderBoard(true);
  setInterval(pushLead, FEED_MS);
  setInterval(tickTimes, 15000);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
