import {
  TYPES,
  TYPE_ORDER,
  HOURLY,
  estimate,
  buildBrief,
  briefToText,
  fmtRub,
} from "./estimator.js";

const TG = "https://t.me/VibeBase_bbbot?start=site_hero";
const MIN_CHARS = 12;

const $ = (sel) => document.querySelector(sel);
const typesEl = $("#types");
const form = $("#form");
const desc = $("#desc");
const errorEl = $("#error");
const sheet = $("#sheet");
const goBtn = $("#go");

const state = { type: null, generated: false, lastText: "" };

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderTypes() {
  typesEl.innerHTML = TYPE_ORDER.map((id) => {
    const t = TYPES[id];
    return `
      <label class="type">
        <input type="radio" name="type" value="${id}">
        <span class="type__card">
          <span class="type__n">${t.code}</span>
          <span class="type__name">${esc(t.name)}</span>
          <span class="type__price">от ${fmtRub(t.base)}</span>
        </span>
      </label>`;
  }).join("");
}

function refFor(type, text) {
  let h = 2166136261;
  const s = type + "|" + text.trim().toLowerCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "BF-" + String((h >>> 0) % 10000).padStart(4, "0");
}

function heatBar(active) {
  return `<div class="heat" role="img" aria-label="Шкала грейдов, выбран ${active}">${["S", "M", "L", "XL"]
    .map((g) => `<span class="heat__seg heat__seg--${g.toLowerCase()}${g === active ? " is-on" : ""}">${g}</span>`)
    .join("")}</div>`;
}

function renderSheet(animate) {
  const est = estimate(state.type, desc.value);
  const brief = buildBrief(est);
  const ref = refFor(state.type, desc.value);
  const g = est.gradeInfo;

  sheet.className = "sheet" + (animate && !reduceMotion ? " is-printing" : "");
  sheet.dataset.grade = est.grade;
  sheet.innerHTML = `
    <div class="sheet__head">
      <span class="sheet__ref">ТЗ-ЛИСТ № ${ref}</span>
      <span class="stamp">ДЕМО · НЕ ОФЕРТА</span>
    </div>
    <h3 class="sheet__title">${esc(brief.title)}</h3>
    <p class="sheet__type">${esc(est.type.long)}</p>

    <div class="verdict">
      <div class="verdict__grade grade--${est.grade.toLowerCase()}" aria-label="Грейд ${est.grade}">
        <span class="verdict__letter">${est.grade}</span>
        <span class="verdict__name">${esc(g.name)}</span>
      </div>
      <div class="verdict__price">
        <span class="verdict__label">Индикативная вилка</span>
        <span class="verdict__num"><span class="nw">${fmtRub(est.min)}</span> <i>–</i> <span class="nw">${fmtRub(est.max)}</span></span>
        <span class="verdict__sub">≈ ${est.hoursMin}–${est.hoursMax} ч по ${fmtRub(HOURLY)}/ч · ${esc(g.days)}</span>
      </div>
    </div>
    ${heatBar(est.grade)}
    <p class="sheet__note">${esc(g.note)} Нижняя граница — ставка «от» для типа «${esc(est.type.name)}».</p>

    <div class="cols">
      <section>
        <h4>Что входит</h4>
        <ul>${brief.scope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </section>
      <section>
        <h4>Распознано в описании</h4>
        ${
          est.features.length
            ? `<ul class="tags">${est.features.map((f) => `<li>${esc(f.label)}</li>`).join("")}</ul>`
            : `<p class="muted">Ключевых тем не найдено — оценка идёт по базовому объёму. Добавьте детали: интеграции, роли, оплату.</p>`
        }
        <h4>Этапы</h4>
        <ol class="stages">${brief.stages
          .map((s) => `<li><span>${esc(s.name)}</span><b>${s.pct}%</b><i style="--w:${s.pct}%"></i></li>`)
          .join("")}</ol>
      </section>
    </div>

    <div class="cols cols--tight">
      <section>
        <h4>Вопросы на созвон</h4>
        <ul>${brief.questions.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </section>
      <section>
        <h4>Вне объёма</h4>
        <ul>${brief.outOfScope.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      </section>
    </div>

    <div class="sheet__actions">
      <a class="btn btn--primary" href="${TG}" target="_blank" rel="noopener">Обсудить в Telegram <span aria-hidden="true">↗</span></a>
      <button type="button" class="btn btn--ghost" id="copy">Скопировать бриф</button>
      <span class="copied" id="copied" role="status"></span>
    </div>
    <p class="sheet__fine">Оценка рассчитана правилами в браузере (длина описания + ключевые темы), не нейросетью. Точная цена — после разбора задачи.</p>
  `;

  const copyBtn = $("#copy");
  copyBtn.addEventListener("click", async () => {
    const text = briefToText(est, brief, ref);
    const note = $("#copied");
    try {
      await navigator.clipboard.writeText(text);
      note.textContent = "Скопировано";
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
      note.textContent = ok ? "Скопировано" : "Не удалось скопировать";
    }
    setTimeout(() => (note.textContent = ""), 2200);
  });
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}
function clearError() {
  errorEl.hidden = true;
  errorEl.textContent = "";
}

function validate() {
  if (!state.type) {
    showError("Сначала выберите тип задачи.");
    typesEl.querySelector("input").focus();
    return false;
  }
  if (desc.value.trim().length < MIN_CHARS) {
    showError(`Опишите задачу хотя бы в нескольких словах (от ${MIN_CHARS} символов).`);
    desc.focus();
    return false;
  }
  clearError();
  return true;
}

function updateCount() {
  $("#desc-count").textContent = `${desc.value.length} / ${desc.maxLength}`;
}

renderTypes();

typesEl.addEventListener("change", (e) => {
  if (e.target.name !== "type") return;
  state.type = e.target.value;
  desc.placeholder = TYPES[state.type].placeholder;
  clearError();
  if (state.generated && desc.value.trim().length >= MIN_CHARS) renderSheet(false);
});

desc.addEventListener("input", () => {
  updateCount();
  if (state.generated) {
    if (desc.value.trim().length >= MIN_CHARS && state.type) {
      clearError();
      renderSheet(false);
    }
  }
});

$("#sample").addEventListener("click", () => {
  if (!state.type) {
    showError("Сначала выберите тип задачи — пример подставится под него.");
    typesEl.querySelector("input").focus();
    return;
  }
  desc.value = TYPES[state.type].sample;
  updateCount();
  clearError();
  desc.focus();
  if (state.generated) renderSheet(false);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;
  state.generated = true;
  renderSheet(true);
  goBtn.textContent = "Пересобрать бриф";
  if (window.matchMedia("(max-width: 900px)").matches) {
    sheet.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
});

updateCount();
