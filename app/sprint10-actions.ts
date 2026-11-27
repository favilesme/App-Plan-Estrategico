"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { getCurrentCycle } from "@/lib/workspace";
import { canDecideAnnual } from "@/lib/sprint8-policy.mts";
import { canonicalJson, planningApprovalIssues, planningManifest, planningSnapshotRows, sha256 } from "@/lib/sprint10-policy.mts";
import { loadSprint10Sources } from "@/lib/sprint10-sources";

const path = "/modulos/exportaciones";
function fail(code: string): never { redirect(`${path}?error=${code}`); }

export async function approvePlanningBaseline(form: FormData) {
  const actor = await getActor();
  if (!actor?.organizationId || !actor.memberId) fail("permission");
  const db = getD1();
  const member = await db.prepare("SELECT role, status, is_leader, is_director, auth_user_id FROM members WHERE id = ? AND organization_id = ?")
    .bind(actor.memberId, actor.organizationId).first<{ role: string; status: string; is_leader: number;
      is_director: number; auth_user_id: string | null }>();
  if (!member || member.auth_user_id !== actor.user.userId || !canDecideAnnual(member)) fail("permission");
  const cycle = await getCurrentCycle(actor.organizationId);
  if (!cycle) fail("source");
  const rows = await loadSprint10Sources(actor.organizationId, cycle.id);
  if ((await planningApprovalIssues(rows.organizations[0], rows.strategy_cycles[0], rows)).length) fail("incomplete");
  const snapshotJson = canonicalJson(planningSnapshotRows(rows));
  if (new TextEncoder().encode(snapshotJson).byteLength > 900_000) fail("too_large");
  const fingerprint = await sha256(snapshotJson);
  if (String(form.get("expected_fingerprint") ?? "") !== fingerprint) fail("stale");
  const rationale = String(form.get("rationale") ?? "").trim();
  if (rationale.length < 20 || rationale.length > 2000) fail("reason");
  const prior = await db.prepare("SELECT id, version, snapshot_sha256 FROM planning_baselines WHERE cycle_id = ? AND organization_id = ? ORDER BY version DESC LIMIT 1")
    .bind(cycle.id, actor.organizationId).first<{ id: string; version: number; snapshot_sha256: string }>();
  if (prior?.snapshot_sha256 === fingerprint) redirect(`${path}?approved=${prior.version}`);
  const id = crypto.randomUUID(), version = (prior?.version ?? 0) + 1;
  const manifestJson = canonicalJson(planningManifest(rows));
  const insertSql = `INSERT INTO planning_baselines
    (id, organization_id, cycle_id, version, prior_id, snapshot_json, snapshot_sha256, manifest_json,
     methodology_version, approved_by_member_id, approved_by_user_id, rationale)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT COALESCE(MAX(version), 0) FROM planning_baselines WHERE cycle_id = ?) = ?`;
  try {
    const result = await db.batch([
      db.prepare(insertSql).bind(id, actor.organizationId, cycle.id, version, prior?.id ?? null,
        snapshotJson, fingerprint, manifestJson, String(cycle.methodology_version),
        actor.memberId, actor.user.userId, rationale, cycle.id, version - 1),
      db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email,
        event_type, subject_type, subject_id, payload_json)
        SELECT ?, ?, ?, ?, ?, 'sprint10.planning_baseline.approved', 'planning_baseline', ?, ?
        WHERE EXISTS (SELECT 1 FROM planning_baselines WHERE id = ? AND cycle_id = ?)`)
        .bind(crypto.randomUUID(), actor.organizationId, cycle.id, actor.user.userId,
          actor.user.email.toLowerCase(), id, JSON.stringify({ version, snapshotSha256: fingerprint,
            priorId: prior?.id ?? null }), id, cycle.id),
    ]);
    if (result[0].meta.changes !== 1 || result[1].meta.changes !== 1) fail("stale");
  } catch (error) {
    if (/UNIQUE constraint|planning_baseline_integrity_required/.test(String(error))) fail("stale");
    throw error;
  }
  revalidatePath(path);
  redirect(`${path}?approved=${version}`);
}
