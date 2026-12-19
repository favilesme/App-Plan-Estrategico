import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";

const source = readFileSync(new URL("../app/foda-actions.ts", import.meta.url), "utf8");
function statement(pattern) {
  const sql = source.match(pattern)?.[1];
  assert.ok(sql, `SQL absent: ${pattern}`);
  return sql;
}
const freezeSet = statement(/db\.prepare\("(UPDATE foda_sets SET status = 'frozen'.*?)"\)/);
const freezeSnapshot = statement(/db\.prepare\(`(INSERT INTO foda_set_snapshots[\s\S]*?)`\)/);
const freezeFactors = statement(/db\.prepare\("(UPDATE foda_factors SET status = 'approved'.*?)"\)/);
const freezeAudit = statement(/db\.prepare\(`(INSERT INTO audit_events[\s\S]*?'foda\.list_frozen'[\s\S]*?)`\)/);
const reopenSet = statement(/db\.prepare\("(UPDATE foda_sets SET version = version \+ 1.*?)"\)/);
const reopenFactors = statement(/db\.prepare\("(UPDATE foda_factors SET status = 'proposed'.*?)"\)/);
const reopenSource = source.slice(source.indexOf("export async function reopenFodaSet"));
const reopenAudit = reopenSource.match(/db\.prepare\(`(INSERT INTO audit_events[\s\S]*?'foda\.list_reopened'[\s\S]*?)`\)/)?.[1];
assert.ok(reopenAudit, "reopen audit SQL absent");

async function fixture() {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: `foda-freeze-${crypto.randomUUID()}` } }));
  const db = await mf.getD1Database("DB");
  await db.prepare("CREATE TABLE foda_sets (id TEXT PRIMARY KEY, version INTEGER, revision INTEGER, status TEXT, frozen_at TEXT, frozen_by_user_id TEXT, updated_at TEXT)").run();
  await db.prepare("CREATE TABLE foda_factors (id TEXT PRIMARY KEY, set_id TEXT, status TEXT)").run();
  await db.prepare("CREATE TABLE foda_set_snapshots (id TEXT PRIMARY KEY, set_id TEXT, version INTEGER, snapshot_json TEXT, validation_ids_json TEXT, consultant_approval_id TEXT, methodology_version TEXT, frozen_by_user_id TEXT, UNIQUE(set_id, version))").run();
  await db.prepare("CREATE TABLE audit_events (id TEXT PRIMARY KEY, organization_id TEXT, cycle_id TEXT, actor_user_id TEXT, actor_email TEXT, event_type TEXT, subject_type TEXT, subject_id TEXT, payload_json TEXT)").run();
  await db.prepare("INSERT INTO foda_sets (id,version,revision,status) VALUES ('set',1,4,'draft')").run();
  await db.prepare("INSERT INTO foda_factors (id,set_id,status) VALUES ('factor','set','proposed')").run();
  return { mf, db };
}

function freeze(db, suffix = "first") {
  const snapshotId = `snap-${suffix}`;
  return db.batch([
    db.prepare(freezeSet).bind("director", "set", 4, 1),
    db.prepare(freezeSnapshot).bind(snapshotId, "set", 1, "{}", "[]", null, "AP-PE-2026.09-MDEP-1.1", "director", "set", 4, 1),
    db.prepare(freezeFactors).bind("set", snapshotId),
    db.prepare(freezeAudit).bind(`audit-${suffix}`, "org", "cycle", "director", "director@example.invalid", "set", "{}", snapshotId),
  ]);
}

test("FODA freeze rolls back the status when its historical snapshot cannot be inserted", async () => {
  const { mf, db } = await fixture();
  try {
    await db.prepare("INSERT INTO foda_set_snapshots (id,set_id,version,snapshot_json,validation_ids_json,methodology_version,frozen_by_user_id) VALUES ('existing','set',1,'{}','[]','AP','user')").run();
    await assert.rejects(freeze(db), /UNIQUE constraint/);
    assert.equal((await db.prepare("SELECT status FROM foda_sets WHERE id='set'").first()).status, "draft");
    assert.equal((await db.prepare("SELECT status FROM foda_factors WHERE id='factor'").first()).status, "proposed");
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM audit_events").first()).n, 0);
  } finally { await mf.dispose(); }
});

test("FODA freeze writes one snapshot and audit, and a stale revision writes nothing", async () => {
  const { mf, db } = await fixture();
  try {
    await db.prepare("UPDATE foda_sets SET revision=5 WHERE id='set'").run();
    assert.deepEqual((await freeze(db, "stale")).map(row => row.meta.changes), [0, 0, 0, 0]);
    await db.prepare("UPDATE foda_sets SET revision=4 WHERE id='set'").run();
    assert.deepEqual((await freeze(db)).map(row => row.meta.changes), [1, 1, 1, 1]);
    assert.equal((await db.prepare("SELECT status FROM foda_sets WHERE id='set'").first()).status, "frozen");
    assert.equal((await db.prepare("SELECT status FROM foda_factors WHERE id='factor'").first()).status, "approved");
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM foda_set_snapshots WHERE set_id='set'").first()).n, 1);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE event_type='foda.list_frozen'").first()).n, 1);
  } finally { await mf.dispose(); }
});

test("FODA reopen records one event and rejects a stale replay", async () => {
  const { mf, db } = await fixture();
  try {
    await freeze(db);
    const write = suffix => db.batch([
      db.prepare(reopenSet).bind("set", 1),
      db.prepare(reopenFactors).bind("set", "set", 2),
      db.prepare(reopenAudit).bind(`reopen-${suffix}`, "org", "cycle", "director", "director@example.invalid",
        "set", JSON.stringify({ previousVersion: 1, newVersion: 2, reason: "[SIMULADO PARA PRUEBA] Corrección." }), "set", 2, "set", 2),
    ]);
    assert.deepEqual((await write("first")).map(row => row.meta.changes), [1, 1, 1]);
    assert.deepEqual((await write("stale")).map(row => row.meta.changes), [0, 0, 0]);
    assert.equal((await db.prepare("SELECT version,status FROM foda_sets WHERE id='set'").first()).version, 2);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM audit_events WHERE event_type='foda.list_reopened'").first()).n, 1);
  } finally { await mf.dispose(); }
});
