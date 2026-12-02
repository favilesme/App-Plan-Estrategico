import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare } from "miniflare";

const action = readFileSync(new URL("../app/sprint2-actions.ts", import.meta.url), "utf8");
const answerSql = action.match(/const answerWriteSql = `([\s\S]*?)`;/)?.[1];
const auditSql = action.match(/const auditWriteSql = `([\s\S]*?)`;/)?.[1];
assert.ok(answerSql && auditSql, "the action SQL must remain extractable for this test");

test("D1 batch only audits a successful versioned philosophy write", async () => {
  const mf = new Miniflare({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: "sprint10-philosophy" } });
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
