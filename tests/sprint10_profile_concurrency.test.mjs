import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { dependentStatementBumpSql, projectProfileChanged, projectProfileFingerprint,
  projectProfileInsertSql, projectProfileRevisionSql, projectProfileUpdateSql } from "../lib/sprint2-profile-write.mts";

const action = readFileSync(new URL("../app/sprint2-actions.ts", import.meta.url), "utf8");
const auditSql = action.match(/const writes = \[write,\s*db\.prepare\("(INSERT INTO audit_events.*?)"\)/)?.[1];
assert.ok(auditSql, "profile audit SQL must remain extractable");

test("profile first save and concurrent edits retain the winner's author and audit", async () => {
  const mf = new Miniflare(convertV4MiniflareOptions({ modules: true,
    script: "export default { fetch() { return new Response('ok'); } };",
    d1Databases: { DB: "sprint10-profile-concurrency" } }));
  try {
    const db = await mf.getD1Database("DB");
    await db.prepare("CREATE TABLE project_profiles (id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL UNIQUE, scope TEXT NOT NULL, calendar_notes TEXT NOT NULL, primary_sources TEXT NOT NULL, secondary_sources TEXT NOT NULL, updated_by_user_id TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    await db.prepare("CREATE TABLE philosophy_statements (id TEXT PRIMARY KEY, cycle_id TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    await db.prepare("CREATE TABLE audit_events (id TEXT PRIMARY KEY, organization_id TEXT, cycle_id TEXT, actor_user_id TEXT, actor_email TEXT, event_type TEXT, subject_type TEXT, subject_id TEXT, payload_json TEXT)").run();
    const snapshot = async () => db.prepare("SELECT id,scope,calendar_notes,primary_sources,secondary_sources FROM project_profiles WHERE cycle_id='cycle'").first();
    const revision = async (profile) => profile
      ? (await db.prepare(projectProfileRevisionSql).bind("cycle", profile.id).first())?.id ?? null : null;
    const save = async (actor, previous, next, expectedRevision = null) => {
      const id = previous?.id ?? `profile-${actor}`;
      const auditId = `audit-${actor}`;
      const write = previous
        ? db.prepare(projectProfileUpdateSql).bind(next.scope, next.calendar_notes, next.primary_sources,
          next.secondary_sources, actor, id, "cycle", previous.scope, previous.calendar_notes,
          previous.primary_sources, previous.secondary_sources, "cycle", id, expectedRevision ?? "")
        : db.prepare(projectProfileInsertSql).bind(id, "cycle", next.scope, next.calendar_notes,
          next.primary_sources, next.secondary_sources, actor);
      const writes = [write, db.prepare(auditSql).bind(auditId, "org", "cycle", actor,
        `${actor}@example.invalid`, "profile.saved", "project_profile", id, "{}")];
      if (previous) writes.push(db.prepare(dependentStatementBumpSql).bind("cycle", auditId));
      return db.batch(writes);
    };
    const first = await Promise.all([
      save("owner-a", null, { scope: "a", calendar_notes: "a", primary_sources: "a", secondary_sources: "a" }),
      save("owner-b", null, { scope: "b", calendar_notes: "b", primary_sources: "b", secondary_sources: "b" }),
    ]);
    assert.deepEqual(first.map(([row]) => row.meta.changes).sort(), [0, 1]);
    assert.deepEqual(first.map(([, row]) => row.meta.changes).sort(), [0, 1]);
    const prior = await snapshot();
    const initialRevision = await revision(prior);
    assert.equal((await projectProfileFingerprint(prior, initialRevision)).length, 64);
    assert.equal(projectProfileChanged(prior, prior), false);
    await db.prepare("INSERT INTO philosophy_statements (id,cycle_id) VALUES ('mission','cycle'),('vision','cycle')").run();

    const edits = await Promise.all([
      save("edit-a", prior, { scope: "changed-a", calendar_notes: prior.calendar_notes,
        primary_sources: prior.primary_sources, secondary_sources: prior.secondary_sources }, initialRevision),
      save("edit-b", prior, { scope: "changed-b", calendar_notes: prior.calendar_notes,
        primary_sources: prior.primary_sources, secondary_sources: prior.secondary_sources }, initialRevision),
    ]);
    assert.deepEqual(edits.map(([row]) => row.meta.changes).sort(), [0, 1]);
    assert.deepEqual(edits.map(([, row]) => row.meta.changes).sort(), [0, 1]);
    assert.equal((await db.prepare("SELECT count(*) AS n FROM audit_events").first()).n, 2);
    assert.deepEqual((await db.prepare("SELECT version FROM philosophy_statements ORDER BY id").all()).results.map((row) => row.version), [2, 2]);
    const current = await snapshot();
    assert.notEqual(await projectProfileFingerprint(prior, initialRevision), await projectProfileFingerprint(current, await revision(current)));
    assert.equal((await db.prepare("SELECT updated_by_user_id FROM project_profiles WHERE cycle_id='cycle'").first()).updated_by_user_id,
      current.scope === "changed-a" ? "edit-a" : "edit-b");
    const stale = await save("stale", prior, { ...prior, scope: "stale" }, initialRevision);
    assert.deepEqual(stale.map((row) => row.meta.changes), [0, 0, 0]);
    assert.equal((await db.prepare("SELECT count(*) AS n FROM audit_events").first()).n, 2);
    const beforeRevert = await snapshot();
    const beforeRevertRevision = await revision(beforeRevert);
    assert.deepEqual((await save("revert", beforeRevert, prior, beforeRevertRevision)).map((row) => row.meta.changes), [1, 1, 2]);
    const reverted = await snapshot();
    assert.equal(reverted.scope, prior.scope);
    assert.notEqual(await projectProfileFingerprint(prior, initialRevision), await projectProfileFingerprint(reverted, await revision(reverted)));
    assert.deepEqual((await save("stale-aba", prior, { ...prior, scope: "stale" }, initialRevision)).map((row) => row.meta.changes), [0, 0, 0]);
  } finally {
    await mf.dispose();
  }
});
