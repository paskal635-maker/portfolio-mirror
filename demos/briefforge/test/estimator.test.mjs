import test from "node:test";
import assert from "node:assert/strict";
import { TYPES, TYPE_ORDER, estimate, detectFeatures, gradeFor, buildBrief, briefToText, fmtRub, HOURLY } from "../estimator.js";

const BASES = { bot: 25000, parser: 15000, api: 20000, actions: 12000, dashboard: 30000, agent: 60000 };

test("VibeHub base bands and hourly rate", () => {
  assert.equal(HOURLY, 2500);
  assert.deepEqual(TYPE_ORDER.slice().sort(), Object.keys(BASES).sort());
  for (const [id, base] of Object.entries(BASES)) assert.equal(TYPES[id].base, base);
});

test("a minimal description lands on grade S and starts at the base price", () => {
  for (const id of TYPE_ORDER) {
    const e = estimate(id, "Нужна простая штука");
    assert.equal(e.grade, "S");
    assert.equal(e.min, BASES[id]);
    assert.ok(e.max > e.min);
  }
});

test("price never drops below the 'from' band and bands grow with grade", () => {
  const long = "Бот с оплатой Stripe, авторизацией и ролями, админкой, интеграцией с CRM и Google Таблицами, рассылками по расписанию, выгрузкой в Excel, Docker-деплоем, высокой нагрузкой, автотестами и мобильной версией. Срочно.";
  const e = estimate("bot", long);
  assert.equal(e.grade, "XL");
  assert.ok(e.min >= 25000 * 2.8 - 1000);
  assert.ok(e.max <= 25000 * 4.5 + 1000);
});

test("grade thresholds", () => {
  assert.equal(gradeFor(0), "S");
  assert.equal(gradeFor(2), "S");
  assert.equal(gradeFor(3), "M");
  assert.equal(gradeFor(4), "M");
  assert.equal(gradeFor(5), "L");
  assert.equal(gradeFor(6), "L");
  assert.equal(gradeFor(7), "XL");
});

test("feature detection handles Cyrillic word boundaries", () => {
  const ids = (t) => detectFeatures(t).map((f) => f.id);
  assert.ok(ids("нужны роли и права доступа").includes("auth"));
  assert.ok(ids("используем ИИ для ответов").includes("ai"));
  assert.ok(!ids("история").includes("ai"));
  assert.ok(ids("оплата картой").includes("payments"));
  assert.ok(ids("выгрузка в Excel").includes("files"));
  assert.ok(!ids("storage fragment").includes("ai"));
});

test("sample descriptions produce a coherent brief", () => {
  for (const id of TYPE_ORDER) {
    const e = estimate(id, TYPES[id].sample);
    const b = buildBrief(e);
    assert.ok(b.title.length > 0);
    assert.ok(b.scope.length >= TYPES[id].scope.length);
    assert.equal(b.stages.reduce((a, s) => a + s.pct, 0), 100);
    assert.ok(b.questions.length >= 3 && b.questions.length <= 6);
    const txt = briefToText(e, b, "BF-0000");
    assert.match(txt, /не оферта/);
    assert.ok(txt.includes(TYPES[id].long));
  }
});

test("unknown type throws; rub formatting", () => {
  assert.throws(() => estimate("nope", "x"));
  assert.match(fmtRub(25000), /25.000.₽/);
});
