(function () {
  "use strict";

  const { CHANNELS, ALERTS, DAYS } = window.SIGNALDESK_DATA;
  const STORAGE_KEY = "signaldesk.v1";
  const CTA_URL = "https://t.me/VibeBase_bbbot?start=site_hero";

  const STATUSES = [
    { id: "new", label: "Новый", key: "1" },
    { id: "planned", label: "В плане", key: "2" },
    { id: "postponed", label: "Отложен", key: "3" },
    { id: "done", label: "Готово", key: "4" },
  ];
  const STATUS_LABEL = Object.fromEntries(STATUSES.map((s) => [s.id, s.label]));
  const CHANNEL_BY_ID = Object.fromEntries(CHANNELS.map((c) => [c.id, c]));
  const NARROW = window.matchMedia("(max-width: 1020px)");

  const loadedAt = Date.now();
  const initialStatus = Object.fromEntries(ALERTS.map((a) => [a.id, a.status]));

  const state = {
    alerts: ALERTS.map((a) => ({ ...a, received: loadedAt - a.ago * 60000, note: "", history: [] })),
    status: "all",
    channel: "all",
    query: "",
    selected: null,
    undo: [],
  };

  const $ = (sel) => document.querySelector(sel);
  const els = {
    feed: $("#feed"),
    feedCount: $("#feedCount"),
    stats: $("#stats"),
    detail: $("#detail"),
    statusFilters: $("#statusFilters"),
    channelFilters: $("#channelFilters"),
    q: $("#q"),
    toast: $("#toast"),
    help: $("#help"),
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!raw) return;
      state.alerts.forEach((a) => {
        if (raw.s && STATUS_LABEL[raw.s[a.id]]) a.status = raw.s[a.id];
        if (raw.n && typeof raw.n[a.id] === "string") a.note = raw.n[a.id].slice(0, 600);
        if (raw.h && Array.isArray(raw.h[a.id])) a.history = raw.h[a.id].filter((h) => Array.isArray(h) && h.length === 3).slice(-20);
      });
    } catch (e) {
      /* storage unavailable or corrupted: start from seed data */
    }
  }

  function saveStore() {
    try {
      const s = {}, n = {}, h = {};
      state.alerts.forEach((a) => {
        if (a.status !== initialStatus[a.id]) s[a.id] = a.status;
        if (a.note) n[a.id] = a.note;
        if (a.history.length) h[a.id] = a.history;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ s, n, h }));
    } catch (e) {
      /* ignore: demo still works in-memory */
    }
  }

  const pad = (n) => String(n).padStart(2, "0");
  const fmtTime = (ts) => {
    const d = new Date(ts);
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  function dayKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  function dayLabel(ts) {
    const now = new Date(loadedAt);
    const k = dayKey(ts);
    if (k === dayKey(loadedAt)) return "Сегодня";
    const y = new Date(now);
    y.setDate(now.getDate() - 1);
    if (k === dayKey(y.getTime())) return "Вчера";
    const d = new Date(ts);
    return d.getDate() + " " + MONTHS[d.getMonth()];
  }
  function fmtFull(ts) {
    const d = new Date(ts);
    return d.getDate() + " " + MONTHS[d.getMonth()] + ", " + fmtTime(ts);
  }
  function relative(ts) {
    const m = Math.round((loadedAt - ts) / 60000);
    if (m < 60) return m + " мин назад";
    if (m < 1440) return Math.floor(m / 60) + " ч назад";
    return Math.floor(m / 1440) + " дн назад";
  }

  function visible() {
    const q = state.query.trim().toLowerCase();
    return state.alerts.filter((a) => {
      if (state.status !== "all" && a.status !== state.status) return false;
      if (state.channel !== "all" && a.ch !== state.channel) return false;
      if (q) {
        const hay = (a.title + " " + a.body + " " + a.tags.join(" ") + " " + CHANNEL_BY_ID[a.ch].name + " " + a.id).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function sparkline(values, opts) {
    const w = 132, h = 34, pad2 = 3;
    const max = Math.max(1, ...values);
    const min = opts && opts.zeroBase ? 0 : Math.min(...values);
    const span = Math.max(1, max - min);
    const step = (w - pad2 * 2) / (values.length - 1);
    const pts = values.map((v, i) => [pad2 + i * step, h - pad2 - ((v - min) / span) * (h - pad2 * 2)]);
    const line = pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const area = "M" + pts[0][0] + "," + h + " L" + line.replace(/ /g, " L") + " L" + pts[pts.length - 1][0] + "," + h + " Z";
    const last = pts[pts.length - 1];
    return (
      '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + area + '" class="spark-area"/>' +
      '<polyline points="' + line + '" class="spark-line"/>' +
      '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.4" class="spark-dot"/></svg>'
    );
  }

  function renderStats() {
    const perDay = (fn) => {
      const arr = new Array(DAYS).fill(0);
      state.alerts.forEach((a) => {
        const idx = DAYS - 1 - Math.min(DAYS - 1, Math.floor(a.ago / 1440));
        arr[idx] += fn(a);
      });
      return arr;
    };
    const total = state.alerts.length;
    const count = (st) => state.alerts.filter((a) => a.status === st).length;
    const newCount = count("new");
    const done = count("done");
    const open = total - done;
    const scoreSum = perDay((a) => a.score);
    const dayCount = perDay(() => 1);
    const scoreAvg = scoreSum.map((s, i) => (dayCount[i] ? s / dayCount[i] : 0));
    const avgScore = Math.round(state.alerts.reduce((s, a) => s + a.score, 0) / total);
    const cards = [
      { k: "Алертов за 14 дн", v: total, sub: "из 5 каналов", s: sparkline(dayCount, { zeroBase: true }) },
      { k: "Новых", v: newCount, sub: open + " открыто всего", s: sparkline(perDay((a) => (a.status === "new" ? 1 : 0)), { zeroBase: true }), hot: true },
      { k: "Закрыто", v: Math.round((done / total) * 100) + "%", sub: done + " из " + total, s: sparkline(perDay((a) => (a.status === "done" ? 1 : 0)), { zeroBase: true }) },
      { k: "Средний match", v: avgScore, sub: "по шкале 0–100", s: sparkline(scoreAvg) },
    ];
    els.stats.innerHTML = cards
      .map(
        (c) =>
          '<article class="stat' + (c.hot ? " hot" : "") + '"><div><h3>' + esc(c.k) + '</h3><p class="num">' + esc(c.v) + "</p><p class=\"sub\">" + esc(c.sub) + "</p></div>" + c.s + "</article>"
      )
      .join("");
  }

  function renderFilters() {
    const counts = { all: state.alerts.length };
    STATUSES.forEach((s) => (counts[s.id] = state.alerts.filter((a) => a.status === s.id).length));
    const sItems = [{ id: "all", label: "Все", key: "" }].concat(STATUSES);
    els.statusFilters.innerHTML = sItems
      .map(
        (s) =>
          '<button type="button" class="chip st-' + s.id + (state.status === s.id ? " on" : "") + '" data-status="' + s.id + '" aria-pressed="' + (state.status === s.id) + '"><i class="dot"></i><span>' + s.label + '</span><b>' + counts[s.id] + "</b></button>"
      )
      .join("");
    const cCounts = {};
    state.alerts.forEach((a) => (cCounts[a.ch] = (cCounts[a.ch] || 0) + 1));
    const cItems = [{ id: "all", name: "Все каналы", hue: null }].concat(CHANNELS);
    els.channelFilters.innerHTML = cItems
      .map((c) => {
        const style = c.hue === null ? "" : ' style="--h:' + c.hue + '"';
        return '<button type="button" class="chip ch' + (state.channel === c.id ? " on" : "") + '" data-channel="' + c.id + '" aria-pressed="' + (state.channel === c.id) + '"' + style + '><i class="dot"></i><span>' + esc(c.name) + "</span><b>" + (c.id === "all" ? state.alerts.length : cCounts[c.id] || 0) + "</b></button>";
      })
      .join("");
  }

  function bars(score) {
    const on = Math.ceil(score / 20);
    let out = '<span class="bars" title="match ' + score + '" aria-label="match ' + score + ' из 100">';
    for (let i = 1; i <= 5; i++) out += '<i class="' + (i <= on ? "on" : "") + '" style="height:' + (4 + i * 2.4) + 'px"></i>';
    return out + "</span>";
  }

  function cardHTML(a) {
    const ch = CHANNEL_BY_ID[a.ch];
    const first = a.body.split("\n")[0];
    const ticks = a.status === "new" ? "✓" : "✓✓";
    return (
      '<li class="row" data-id="' + a.id + '">' +
      '<button type="button" class="card st-' + a.status + (a.id === state.selected ? " sel" : "") + '" data-id="' + a.id + '" style="--h:' + ch.hue + '" aria-current="' + (a.id === state.selected) + '">' +
      '<span class="avatar" aria-hidden="true">' + esc(a.from.charAt(0)) + "</span>" +
      '<span class="bubble">' +
      '<span class="who"><b>' + esc(a.from) + "</b><em>" + esc(ch.name) + "</em></span>" +
      '<strong class="title">' + esc(a.title) + "</strong>" +
      '<span class="excerpt">' + esc(first) + "</span>" +
      '<span class="tags">' + a.tags.map((t) => "<u>#" + esc(t) + "</u>").join("") + "</span>" +
      '<span class="meta">' + bars(a.score) + '<span class="budget">' + esc(a.budget) + '</span><span class="pill st-' + a.status + '"><i class="dot"></i>' + STATUS_LABEL[a.status] + '</span><time>' + fmtTime(a.received) + ' <span class="tick">' + ticks + "</span></time></span>" +
      "</span></button></li>"
    );
  }

  function renderFeed() {
    const list = visible();
    els.feedCount.textContent = list.length + " из " + state.alerts.length + " алертов";
    if (!list.length) {
      els.feed.innerHTML = '<li class="empty"><p>Ничего не найдено</p><span>Измените фильтры или очистите поиск.</span></li>';
      return list;
    }
    let html = "";
    let lastDay = null;
    list.forEach((a) => {
      const dk = dayKey(a.received);
      if (dk !== lastDay) {
        html += '<li class="day" aria-hidden="true"><span>' + dayLabel(a.received) + "</span></li>";
        lastDay = dk;
      }
      html += cardHTML(a);
    });
    els.feed.innerHTML = html;
    return list;
  }

  function renderDetail() {
    const a = state.alerts.find((x) => x.id === state.selected);
    if (!a) {
      els.detail.innerHTML = '<div class="detail-empty"><div class="radar" aria-hidden="true"></div><p>Выберите алерт слева</p><span>Здесь появятся текст, вердикт и история статусов.</span></div>';
      return;
    }
    const ch = CHANNEL_BY_ID[a.ch];
    const body = a.body.split("\n").filter(Boolean).map((p) => "<p>" + esc(p) + "</p>").join("");
    const seg = STATUSES.map(
      (s) =>
        '<button type="button" class="seg st-' + s.id + (a.status === s.id ? " on" : "") + '" data-set="' + s.id + '" aria-pressed="' + (a.status === s.id) + '"><kbd>' + s.key + "</kbd><span>" + s.label + "</span></button>"
    ).join("");
    const hist = [["received", fmtFull(a.received), "Получен"]]
      .concat(a.history.map((h) => ["move", fmtFull(h[0]), STATUS_LABEL[h[1]] + " → " + STATUS_LABEL[h[2]]]))
      .map((r) => '<li><time>' + esc(r[1]) + "</time><span>" + esc(r[2]) + "</span></li>")
      .join("");
    els.detail.innerHTML =
      '<div class="detail-in" style="--h:' + ch.hue + '">' +
      '<div class="detail-top"><span class="id">' + esc(a.id) + '</span><span class="ch-name">' + esc(ch.name) + '</span><button type="button" class="ghost small" data-close aria-label="Закрыть панель">Закрыть <kbd>Esc</kbd></button></div>' +
      "<h2>" + esc(a.title) + "</h2>" +
      '<div class="msg">' + body + '<div class="msg-foot"><span>' + esc(a.from) + "</span><time>" + fmtFull(a.received) + "</time></div></div>" +
      '<dl class="facts"><div><dt>Match</dt><dd>' + bars(a.score) + " " + a.score + "/100</dd></div><div><dt>Бюджет</dt><dd>" + esc(a.budget) + "</dd></div><div><dt>Получен</dt><dd>" + esc(relative(a.received)) + "</dd></div><div><dt>Теги</dt><dd>" + a.tags.map((t) => "#" + esc(t)).join(" ") + "</dd></div></dl>" +
      '<section class="verdict"><h3>Вердикт <span>демо-текст, не ответ модели</span></h3><p>' + esc(a.verdict) + "</p></section>" +
      '<section><h3>Статус</h3><div class="segs" role="group" aria-label="Статус алерта">' + seg + "</div></section>" +
      '<section><h3>Заметка</h3><label class="sr-only" for="note">Заметка к алерту</label><textarea id="note" rows="3" maxlength="600" placeholder="Что сделать, кому написать…">' + esc(a.note) + "</textarea></section>" +
      '<section><h3>История</h3><ol class="timeline">' + hist + "</ol></section>" +
      '<a class="cta block" href="' + CTA_URL + '" target="_blank" rel="noopener noreferrer">В реальности такой алерт приходит в Telegram <span>Открыть бота ↗</span></a>' +
      "</div>";
  }

  function renderAll() {
    renderStats();
    renderFilters();
    renderFeed();
    renderDetail();
    document.body.classList.toggle("detail-open", !!state.selected && NARROW.matches && state.sheet);
  }

  function ensureSelection(list, preferIndex) {
    if (!list.length) {
      state.selected = null;
      return;
    }
    if (state.selected && list.some((a) => a.id === state.selected)) return;
    const i = Math.min(typeof preferIndex === "number" ? preferIndex : 0, list.length - 1);
    state.selected = list[i].id;
  }

  function refresh(preferIndex) {
    const list = visible();
    ensureSelection(list, preferIndex);
    renderAll();
  }

  function select(id, opts) {
    state.selected = id;
    state.sheet = !!(opts && opts.sheet);
    els.feed.querySelectorAll(".card.sel").forEach((c) => {
      c.classList.remove("sel");
      c.setAttribute("aria-current", "false");
    });
    const card = els.feed.querySelector('.card[data-id="' + id + '"]');
    if (card) {
      card.classList.add("sel");
      card.setAttribute("aria-current", "true");
      if (opts && opts.scroll) card.scrollIntoView({ block: "nearest" });
    }
    renderDetail();
    document.body.classList.toggle("detail-open", NARROW.matches && state.sheet);
  }

  function setStatus(id, next) {
    const a = state.alerts.find((x) => x.id === id);
    if (!a || a.status === next) return;
    const list = visible();
    const idx = Math.max(0, list.findIndex((x) => x.id === id));
    const prev = a.status;
    a.status = next;
    a.history.push([Date.now(), prev, next]);
    state.undo.push({ id, from: prev, to: next });
    saveStore();
    const stillVisible = visible().some((x) => x.id === id);
    if (!stillVisible) state.selected = null;
    refresh(idx);
    toast(a.id + ": " + STATUS_LABEL[prev] + " → " + STATUS_LABEL[next], true);
  }

  function undo() {
    const u = state.undo.pop();
    if (!u) return;
    const a = state.alerts.find((x) => x.id === u.id);
    if (!a) return;
    a.history.push([Date.now(), a.status, u.from]);
    a.status = u.from;
    saveStore();
    state.selected = a.id;
    if (!visible().some((x) => x.id === a.id)) {
      state.status = "all";
      state.channel = "all";
    }
    refresh();
    toast("Отменено: " + a.id + " снова «" + STATUS_LABEL[a.status] + "»", false);
  }

  let toastTimer;
  function toast(msg, withUndo) {
    els.toast.hidden = false;
    els.toast.innerHTML = "<span>" + esc(msg) + "</span>" + (withUndo ? '<button type="button" data-undo>Отменить <kbd>z</kbd></button>' : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (els.toast.hidden = true), 4500);
  }

  function move(delta) {
    const list = visible();
    if (!list.length) return;
    const i = list.findIndex((a) => a.id === state.selected);
    const next = list[Math.max(0, Math.min(list.length - 1, (i < 0 ? 0 : i + delta)))];
    select(next.id, { scroll: true, sheet: false });
  }

  function setHelp(open) {
    els.help.hidden = !open;
    if (open) $("#helpClose").focus();
  }

  function cycleStatus() {
    const order = ["all"].concat(STATUSES.map((s) => s.id));
    state.status = order[(order.indexOf(state.status) + 1) % order.length];
    state.selected = null;
    refresh();
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");
    if (e.key === "Escape") {
      if (!els.help.hidden) return setHelp(false);
      if (typing) {
        if (t === els.q && state.query) {
          els.q.value = "";
          state.query = "";
          state.selected = null;
          refresh();
        }
        return t.blur();
      }
      if (document.body.classList.contains("detail-open")) {
        state.sheet = false;
        return document.body.classList.remove("detail-open");
      }
      return;
    }
    if (typing || !els.help.hidden) return;
    switch (e.key) {
      case "j":
      case "ArrowDown":
        e.preventDefault();
        return move(1);
      case "k":
      case "ArrowUp":
        e.preventDefault();
        return move(-1);
      case "Enter":
        if (t && (t.tagName === "BUTTON" || t.tagName === "A")) return;
        if (state.selected) select(state.selected, { sheet: true });
        return;
      case "1":
      case "2":
      case "3":
      case "4":
        if (state.selected) setStatus(state.selected, STATUSES[+e.key - 1].id);
        return;
      case "z":
        return undo();
      case "f":
        return cycleStatus();
      case "/":
        e.preventDefault();
        return els.q.focus();
      case "?":
        return setHelp(true);
    }
  });

  els.feed.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) select(card.dataset.id, { sheet: true });
  });

  els.detail.addEventListener("click", (e) => {
    const set = e.target.closest("[data-set]");
    if (set) return setStatus(state.selected, set.dataset.set);
    if (e.target.closest("[data-close]")) {
      state.sheet = false;
      document.body.classList.remove("detail-open");
    }
  });

  els.detail.addEventListener("input", (e) => {
    if (e.target.id !== "note") return;
    const a = state.alerts.find((x) => x.id === state.selected);
    if (a) {
      a.note = e.target.value;
      saveStore();
    }
  });

  els.statusFilters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-status]");
    if (!b) return;
    state.status = b.dataset.status;
    state.selected = null;
    refresh();
  });
  els.channelFilters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-channel]");
    if (!b) return;
    state.channel = b.dataset.channel;
    state.selected = null;
    refresh();
  });
  els.q.addEventListener("input", () => {
    state.query = els.q.value;
    state.selected = null;
    refresh();
  });
  els.toast.addEventListener("click", (e) => {
    if (e.target.closest("[data-undo]")) undo();
  });
  $("#helpBtn").addEventListener("click", () => setHelp(true));
  $("#helpClose").addEventListener("click", () => setHelp(false));
  els.help.addEventListener("click", (e) => {
    if (e.target === els.help) setHelp(false);
  });
  $("#resetBtn").addEventListener("click", () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignore */
    }
    state.alerts.forEach((a) => {
      a.status = initialStatus[a.id];
      a.note = "";
      a.history = [];
    });
    state.undo = [];
    state.status = "all";
    state.channel = "all";
    state.query = "";
    els.q.value = "";
    state.selected = null;
    refresh();
    toast("Демо-данные сброшены", false);
  });

  state.sheet = false;
  loadStore();
  refresh();
})();
