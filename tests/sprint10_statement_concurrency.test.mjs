import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { philosophyStatementWriteSql } from "../lib/sprint2-statement-write.mts";

const action = readFileSync(new URL("../app/sprint2-actions.ts", import.meta.url), "utf8");
const auditSql = action.match(/function auditChangedStatement[\s\S]*?db\.prepare\("(INSERT INTO audit_events.*?)"\)/)?.[1];
assert.ok(auditSql, "conditional audit SQL must remain extractable");

test("concurrent statement drafts keep one author, one version and one audit", async () => {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: "sprint10-statement-concurrency" } }));
  try {
    const db = await mf.getD1Database("DB");
    await db.prepare("CREATE TABLE philosophy_answers (id TEXT PRIMARY KEY, cycle_id TEXT, question_key TEXT, answer TEXT, version INTEGER NOT NULL DEFAULT 1, UNIQUE(cycle_id,question_key))").run();
    await db.prepare("CREATE TABLE philosophy_statements (id TEXT PRIMARY KEY, cycle_id TEXT, kind TEXT, statement TEXT, version INTEGER NOT NULL DEFAULT 1, updated_by_user_id TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(cycle_id,kind))").run();
    await db.prepare("INSERT INTO philosophy_statements (id,cycle_id,kind,statement,updated_by_user_id) VALUES ('legacy','other-cycle','vision','Aprobación anterior','prior-editor')").run();
    await db.prepare(readFileSync(new URL("../drizzle/0023_statement_draft_origin.sql", import.meta.url), "utf8")).run();
    const legacy = await db.prepare("SELECT statement, version, draft_origin FROM philosophy_statements WHERE id='legacy'").first();
    assert.deepEqual(legacy, { statement: "Aprobación anterior", version: 1, draft_origin: "unspecified" });
    await db.prepare("CREATE TABLE audit_events (id TEXT PRIMARY KEY, organization_id TEXT, cycle_id TEXT, actor_user_id TEXT, actor_email TEXT, event_type TEXT, subject_type TEXT, subject_id TEXT, payload_json TEXT)").run();
    const keys = ["mission_who", "mission_what", "mission_how", "mission_for_whom"];
    for (let i = 0; i < keys.length - 1; i++) {
      await db.prepare("INSERT INTO philosophy_answers (id,cycle_id,question_key,answer) VALUES (?,?,?,?)")
        .bind(`answer-${i}`, "cycle", keys[i], `[SIMULADO PARA PRUEBA] Respuesta ${i}`).run();
    }
    const write = async (label, statementId, expectedStatementVersion, answerVersions) => {
      const binds = keys.flatMap((key, i) => [`answer-${i}`, "cycle", key, answerVersions[i]]);
      return db.batch([
        db.prepare(philosophyStatementWriteSql(keys.length)).bind(statementId, "cycle", "mission",
          `[SIMULADO PARA PRUEBA] Misión redactada por ${label}`, "ai_assisted_draft", label, ...binds, expectedStatementVersion),
        db.prepare(auditSql).bind(`audit-${label}`, "org", "cycle", label, `${label}@example.invalid`,
          "philosophy.statement_saved", "philosophy_statement", statementId, "{}"),
      ]);
    };

    // A missing answer cannot produce a statement or an audit, even with a valid form version.
    assert.deepEqual((await write("incomplete", "draft-incomplete", 0, [1, 1, 1, 1]))
      .map((row) => row.meta.changes), [0, 0]);
    await db.prepare("INSERT INTO philosophy_answers (id,cycle_id,question_key,answer) VALUES (?,?,?,?)")
      .bind("answer-3", "cycle", keys[3], "[SIMULADO PARA PRUEBA] Respuesta 3").run();

    const initial = await Promise.all([
      write("leader-a", "draft-a", 0, [1, 1, 1, 1]),
      write("leader-b", "draft-b", 0, [1, 1, 1, 1]),
    ]);
    assert.deepEqual(initial.map(([row]) => row.meta.changes).sort(), [0, 1]);
    assert.deepEqual(initial.map(([, row]) => row.meta.changes).sort(), [0, 1]);
    const first = await db.prepare("SELECT id,version,draft_origin,updated_by_user_id FROM philosophy_statements WHERE cycle_id='cycle' AND kind='mission'").first();
    assert.equal(first.version, 1);
    assert.equal(first.draft_origin, "ai_assisted_draft");
    assert.ok(["leader-a", "leader-b"].includes(first.updated_by_user_id));

    const edits = await Promise.all([
      write("edit-a", first.id, 1, [1, 1, 1, 1]),
      write("edit-b", first.id, 1, [1, 1, 1, 1]),
    ]);
    assert.deepEqual(edits.map(([row]) => row.meta.changes).sort(), [0, 1]);
    assert.deepEqual(edits.map(([, row]) => row.meta.changes).sort(), [0, 1]);
    assert.equal((await db.prepare("SELECT version FROM philosophy_statements WHERE id = ?").bind(first.id).first()).version, 2);

    // A changed workshop answer invalidates a form prepared from its old version.
    await db.prepare("UPDATE philosophy_answers SET answer = ?, version = version + 1 WHERE id = 'answer-2'")
      .bind("[SIMULADO PARA PRUEBA] Respuesta corregida").run();
    assert.deepEqual((await write("stale-answer", first.id, 2, [1, 1, 1, 1]))
      .map((row) => row.meta.changes), [0, 0]);
    assert.deepEqual((await write("fresh-answer", first.id, 2, [1, 1, 2, 1]))
      .map((row) => row.meta.changes), [1, 1]);
    assert.equal((await db.prepare("SELECT version FROM philosophy_statements WHERE id = ?").bind(first.id).first()).version, 3);
    assert.equal((await db.prepare("SELECT count(*) AS n FROM audit_events").first()).n, 3);
  } finally {
    await mf.dispose();
  }
});
