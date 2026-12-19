import test from 'node:test';
import assert from 'node:assert/strict';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { diagnosticReviewSql, statementReviewSql, valueReviewSql } from '../lib/sprint2-review-write.mts';

async function fixture(label) {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: `sprint10-review-${label}` } }));
  const db = await mf.getD1Database('DB');
  await db.prepare('CREATE TABLE approvals (id TEXT PRIMARY KEY, cycle_id TEXT, gate_key TEXT, subject_id TEXT, status TEXT, reviewer_user_id TEXT, rationale TEXT, source_ids_json TEXT, methodology_version TEXT)').run();
  await db.prepare('CREATE TABLE philosophy_statements (id TEXT PRIMARY KEY, cycle_id TEXT, kind TEXT, version INTEGER)').run();
  await db.prepare('CREATE TABLE value_behaviors (id TEXT PRIMARY KEY, cycle_id TEXT, version INTEGER, mission_link TEXT, vision_link TEXT)').run();
  await db.prepare('CREATE TABLE diagnostic_inputs (id TEXT PRIMARY KEY, cycle_id TEXT, area TEXT, version INTEGER)').run();
  await db.prepare('CREATE TABLE audit_events (id TEXT PRIMARY KEY, event_type TEXT)').run();
  return { mf, db };
}

const auditSql = "INSERT INTO audit_events (id,event_type) SELECT ?,? WHERE changes() = 1";
const approval = (id, gate, subject) => [id, 'cycle', gate, subject, 'approved', 'consultant',
  '[SIMULADO PARA PRUEBA] Revisión favorable de versión exacta.', '[]', 'AP-PE-2026.09-MDEP-1.1'];

test('statement review rejects an old version without an approval or audit', async () => {
  const { mf, db } = await fixture('statement');
  try {
    await db.prepare("INSERT INTO philosophy_statements VALUES ('mission','cycle','mission',1)").run();
    await db.prepare("UPDATE philosophy_statements SET version=2 WHERE id='mission'").run();
    const attempt = (id, version) => db.batch([
      db.prepare(statementReviewSql).bind(...approval(id, 'philosophy.mission', `mission:v${version}`), 'mission', 'cycle', 'mission', version),
      db.prepare(auditSql).bind(`audit-${id}`, 'philosophy.statement_reviewed'),
    ]);
    assert.deepEqual((await attempt('old', 1)).map((row) => row.meta.changes), [0, 0]);
    assert.deepEqual((await attempt('current', 2)).map((row) => row.meta.changes), [1, 1]);
    assert.equal((await db.prepare('SELECT count(*) AS n FROM approvals').first()).n, 1);
    assert.equal((await db.prepare('SELECT count(*) AS n FROM audit_events').first()).n, 1);
  } finally { await mf.dispose(); }
});

test('value review rejects a changed statement and a later request for changes', async () => {
  const { mf, db } = await fixture('value');
  try {
    await db.prepare("INSERT INTO philosophy_statements VALUES ('mission','cycle','mission',1)").run();
    await db.prepare("INSERT INTO philosophy_statements VALUES ('vision','cycle','vision',1)").run();
    await db.prepare("INSERT INTO value_behaviors VALUES ('value','cycle',1,'mission link','vision link')").run();
    await db.prepare('INSERT INTO approvals VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(...approval('mission-v1', 'philosophy.mission', 'mission:v1')).run();
    await db.prepare('INSERT INTO approvals VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(...approval('vision-v1', 'philosophy.vision', 'vision:v1')).run();
    const attempt = (id, missionVersion) => db.batch([
      db.prepare(valueReviewSql).bind(...approval(id, 'philosophy.value', `value:v1|mission:v${missionVersion}|vision:v1`),
        'value', 'cycle', 1, 'mission', 'cycle', missionVersion, 'vision', 'cycle', 1,
        'cycle', `mission:v${missionVersion}`, 'cycle', 'vision:v1'),
      db.prepare(auditSql).bind(`audit-${id}`, 'philosophy.value_reviewed'),
    ]);
    await db.prepare("UPDATE philosophy_statements SET version=2 WHERE id='mission'").run();
    assert.deepEqual((await attempt('old-value', 1)).map((row) => row.meta.changes), [0, 0]);
    await db.prepare('INSERT INTO approvals VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(...approval('mission-v2', 'philosophy.mission', 'mission:v2')).run();
    assert.deepEqual((await attempt('current-value', 2)).map((row) => row.meta.changes), [1, 1]);
    await db.prepare('INSERT INTO approvals VALUES (?,?,?,?,?,?,?,?,?)')
      .bind('vision-request', 'cycle', 'philosophy.vision', 'vision:v1', 'changes_requested', 'consultant', 'Revisar', '[]', 'method').run();
    assert.deepEqual((await attempt('superseded-value', 2)).map((row) => row.meta.changes), [0, 0]);
    assert.equal((await db.prepare("SELECT count(*) AS n FROM approvals WHERE gate_key='philosophy.value'").first()).n, 1);
    assert.equal((await db.prepare('SELECT count(*) AS n FROM audit_events').first()).n, 1);
  } finally { await mf.dispose(); }
});

test('diagnostic review rejects edited and newly added rows', async () => {
  const { mf, db } = await fixture('diagnostic');
  try {
    for (const [id, area] of [['a', 'operativa'], ['b', 'comercial'], ['c', 'financiera']])
      await db.prepare('INSERT INTO diagnostic_inputs VALUES (?,?,?,1)').bind(id, 'cycle', area).run();
    const attempt = (id, versions) => {
      const sources = JSON.stringify(['a', 'b', 'c'].map((key, index) => `${key}:v${versions[index]}`));
      return db.batch([
      db.prepare(diagnosticReviewSql).bind(...approval(id, 'diagnostic.review', `a:v${versions[0]}|b:v${versions[1]}|c:v${versions[2]}`),
        'cycle', sources, 'cycle', sources),
      db.prepare(auditSql).bind(`audit-${id}`, 'diagnostic.reviewed'),
    ]);
    };
    await db.prepare("UPDATE diagnostic_inputs SET version=2 WHERE id='b'").run();
    assert.deepEqual((await attempt('old', [1, 1, 1])).map((row) => row.meta.changes), [0, 0]);
    assert.deepEqual((await attempt('current', [1, 2, 1])).map((row) => row.meta.changes), [1, 1]);
    await db.prepare("INSERT INTO diagnostic_inputs VALUES ('d','cycle','operativa',1)").run();
    assert.deepEqual((await attempt('incomplete', [1, 2, 1])).map((row) => row.meta.changes), [0, 0]);
    assert.equal((await db.prepare("SELECT count(*) AS n FROM approvals WHERE gate_key='diagnostic.review'").first()).n, 1);
  } finally { await mf.dispose(); }
});
