import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const action = readFileSync(new URL("../app/sprint2-actions.ts", import.meta.url), "utf8");
const answerSql = action.match(/const answerWriteSql = `([\s\S]*?)`;/)?.[1];
const auditSql = action.match(/const auditWriteSql = `([\s\S]*?)`;/)?.[1];
const valueSql = action.match(/db\.prepare\("(UPDATE value_behaviors.*?)"\)/)?.[1];
const diagnosticSql = action.match(/db\.prepare\("(UPDATE diagnostic_inputs.*?)"\)/)?.[1];
const changedAuditSql = action.match(/function auditChangedStatement[\s\S]*?db\.prepare\("(INSERT INTO audit_events.*?)"\)/)?.[1];
assert.ok(answerSql && auditSql, "the action SQL must remain extractable for this test");
assert.ok(valueSql && diagnosticSql && changedAuditSql, "the versioned update SQL must remain extractable for this test");

test("D1 batch only audits a successful versioned philosophy write", async () => {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: "sprint10-philosophy" } }));
  try {
    const db = await mf.getD1Database("DB");
    await db.prepare("CREATE TABLE philosophy_answers (id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL, question_key TEXT NOT NULL, answer TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_by_user_id TEXT NOT NULL, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(cycle_id, question_key))").run();
    await db.prepare("CREATE TABLE audit_events (id TEXT PRIMARY KEY, organization_id TEXT, cycle_id TEXT, actor_user_id TEXT, actor_email TEXT, event_type TEXT, subject_type TEXT, subject_id TEXT, payload_json TEXT)").run();
    const write = async (label, expected) => db.batch([
      db.prepare(answerSql).bind(`answer-${label}`, "cycle", "mission_who", `[SIMULADO PARA PRUEBA] ${label}`, label, expected),
      db.prepare(auditSql).bind(`audit-${label}`, "org", "cycle", label, `${label}@example.invalid`,
        "philosophy.answer_saved", "philosophy_answer", `answer-${label}`, "{}"),
    ]);

    const first = await write("first", 0);
    assert.deepEqual(first.map((item) => item.meta.changes), [1, 1]);
    const stale = await write("stale", 0);
    assert.deepEqual(stale.map((item) => item.meta.changes), [0, 0]);
    const second = await write("second", 1);
    assert.deepEqual(second.map((item) => item.meta.changes), [1, 1]);

    const answer = await db.prepare("SELECT id,version,answer,updated_by_user_id FROM philosophy_answers WHERE cycle_id = 'cycle' AND question_key = 'mission_who'").first();
    assert.deepEqual(answer, { id: "answer-first", version: 2,
      answer: "[SIMULADO PARA PRUEBA] second", updated_by_user_id: "second" });
    const audits = await db.prepare("SELECT id FROM audit_events ORDER BY id").all();
    assert.deepEqual(audits.results.map((item) => item.id), ["audit-first", "audit-second"]);
  } finally {
    await mf.dispose();
  }
});

test("D1 batch leaves no audit for stale value and diagnostic edits", async () => {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: "sprint10-value-diagnostic" } }));
  try {
    const db = await mf.getD1Database("DB");
    await db.prepare("CREATE TABLE value_behaviors (id TEXT PRIMARY KEY, cycle_id TEXT, value_name TEXT, behavior TEXT, mission_link TEXT, vision_link TEXT, version INTEGER NOT NULL DEFAULT 1, updated_by_user_id TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await db.prepare("CREATE TABLE diagnostic_inputs (id TEXT PRIMARY KEY, cycle_id TEXT, area TEXT, classification TEXT, statement TEXT, source_type TEXT, source_detail TEXT, period TEXT, version INTEGER NOT NULL DEFAULT 1, updated_by_user_id TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await db.prepare("CREATE TABLE audit_events (id TEXT PRIMARY KEY, organization_id TEXT, cycle_id TEXT, actor_user_id TEXT, actor_email TEXT, event_type TEXT, subject_type TEXT, subject_id TEXT, payload_json TEXT)").run();
    await db.prepare("INSERT INTO value_behaviors (id,cycle_id,value_name,behavior,version) VALUES ('value','cycle','[SIMULADO PARA PRUEBA] inicial','Conducta inicial',1)").run();
    await db.prepare("INSERT INTO diagnostic_inputs (id,cycle_id,area,classification,statement,source_type,source_detail,period,version) VALUES ('diagnostic','cycle','operativa','dato','[SIMULADO PARA PRUEBA] inicial','documento','Ficha sintética','2026-Q3',1)").run();
    for (const [kind, sql, params, id] of [
      ["value", valueSql, (label) => [`[SIMULADO PARA PRUEBA] ${label}`, `Conducta ${label}`, "Misión", null, label, "value", "cycle", 1], "value"],
      ["diagnostic", diagnosticSql, (label) => ["operativa", "dato", `[SIMULADO PARA PRUEBA] ${label}`, "documento", "Ficha sintética", "2026-Q3", label, "diagnostic", "cycle", 1], "diagnostic"],
    ]) {
      const write = async (label) => db.batch([
        db.prepare(sql).bind(...params(label)),
        db.prepare(changedAuditSql).bind(`audit-${kind}-${label}`, "org", "cycle", label, `${label}@example.invalid`, `${kind}.saved`, kind, id, "{}"),
      ]);
      assert.deepEqual((await write("first")).map((item) => item.meta.changes), [1, 1]);
      assert.deepEqual((await write("stale")).map((item) => item.meta.changes), [0, 0]);
      const row = await db.prepare(`SELECT version,updated_by_user_id FROM ${kind === "value" ? "value_behaviors" : "diagnostic_inputs"} WHERE id = ?`).bind(id).first();
      assert.deepEqual(row, { version: 2, updated_by_user_id: "first" });
      const audits = await db.prepare("SELECT count(*) AS count FROM audit_events WHERE event_type = ?").bind(`${kind}.saved`).first();
      assert.equal(audits.count, 1);
    }
  } finally {
    await mf.dispose();
  }
});
