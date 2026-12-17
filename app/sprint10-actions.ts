"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { getCurrentCycle } from "@/lib/workspace";
import { canDecideAnnual, quarterBounds } from "@/lib/sprint8-policy.mts";
import { canonicalJson, planningApprovalIssues, planningBaselineIntegrity, planningManifest, planningSnapshotRows,
  quarterIssues, sha256, type PlanningBaselineRecord, type SourceRow } from "@/lib/sprint10-policy.mts";
import { loadSprint10Sources } from "@/lib/sprint10-sources";

const path = "/modulos/exportaciones";
function fail(code: string): never { redirect(`${path}?error=${code}`); }
function failQuarter(quarterKey: string, code: string): never {
  redirect(`${path}?quarter=${encodeURIComponent(quarterKey)}&error=${code}`);
}
const demoMarker = "[SIMULADO PARA PRUEBA]";
function validRationale(value: string, synthetic: boolean): boolean {
  return value.length >= 20 && value.length <= 2000 &&
    (!synthetic || value.includes(demoMarker) && value.replace(demoMarker, "").trim().length >= 20);
}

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
  if (!validRationale(rationale, String(rows.organizations[0].name).includes(demoMarker))) fail("reason");
  const prior = await db.prepare("SELECT id, organization_id, cycle_id, version, snapshot_json, snapshot_sha256, manifest_json FROM planning_baselines WHERE cycle_id = ? AND organization_id = ? ORDER BY version DESC LIMIT 1")
    .bind(cycle.id, actor.organizationId).first<PlanningBaselineRecord>();
  if (prior && !await planningBaselineIntegrity(prior)) fail("integrity");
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

async function directorContext() {
  const actor = await getActor();
  if (!actor?.organizationId || !actor.memberId) fail("permission");
  const db = getD1();
  const member = await db.prepare("SELECT role, status, is_leader, is_director, auth_user_id FROM members WHERE id = ? AND organization_id = ?")
    .bind(actor.memberId, actor.organizationId).first<{ role: string; status: string; is_leader: number;
      is_director: number; auth_user_id: string | null }>();
  if (!member || member.auth_user_id !== actor.user.userId || !canDecideAnnual(member)) fail("permission");
  const cycle = await getCurrentCycle(actor.organizationId);
  if (!cycle) fail("source");
  return { actor, db, cycle };
}

function expectedPeriodRevision(form: FormData, quarterKey: string): number {
  const raw = String(form.get("expected_period_revision") ?? "");
  if (!/^(0|[1-9]\d*)$/.test(raw)) failQuarter(quarterKey, "stale");
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) failQuarter(quarterKey, "stale");
  return value;
}

export async function closeQuarter(form: FormData) {
  const { actor, db, cycle } = await directorContext();
  const quarterKey = String(form.get("quarter_key") ?? "").trim();
  const bounds = quarterBounds(quarterKey);
  if (!bounds || bounds.end < cycle.start_date || bounds.start > cycle.end_date) failQuarter(quarterKey, "period");
  // Allow the whole last day to pass even in UTC-12; no organization timezone is captured.
  if (Date.now() < Date.parse(`${bounds.end}T00:00:00Z`) + 36 * 60 * 60 * 1000) failQuarter(quarterKey, "period_open");
  const rationale = String(form.get("rationale") ?? "").trim();
  if (rationale.length < 20 || rationale.length > 2000) failQuarter(quarterKey, "reason");
  if (String(form.get("reviewed_followup_consistency") ?? "") !== "yes") failQuarter(quarterKey, "review");
  const expected = expectedPeriodRevision(form, quarterKey);
  const prior = await db.prepare("SELECT id, revision, status FROM followup_period_events WHERE cycle_id = ? AND quarter_key = ? ORDER BY revision DESC LIMIT 1")
    .bind(cycle.id, quarterKey).first<{ id: string; revision: number; status: string }>();
  if ((prior?.revision ?? 0) !== expected) failQuarter(quarterKey, "stale");
  if (prior?.status === "closed") failQuarter(quarterKey, "locked");
  const rows = await loadSprint10Sources(actor.organizationId!, cycle.id);
  if (!validRationale(rationale, String(rows.organizations[0].name).includes(demoMarker))) failQuarter(quarterKey, "reason");
  if (quarterIssues(quarterKey, rows.strategy_cycles[0], rows).length) failQuarter(quarterKey, "incomplete");
  const planningJson = canonicalJson(planningSnapshotRows(rows));
  const planningHash = await sha256(planningJson);
  const baseline = await db.prepare("SELECT id, organization_id, cycle_id, version, snapshot_json, snapshot_sha256, manifest_json FROM planning_baselines WHERE cycle_id = ? AND organization_id = ? ORDER BY version DESC LIMIT 1")
    .bind(cycle.id, actor.organizationId).first<PlanningBaselineRecord>();
  if (baseline && !await planningBaselineIntegrity(baseline)) failQuarter(quarterKey, "integrity");
  if (!baseline || baseline.snapshot_sha256 !== planningHash) failQuarter(quarterKey, "baseline");
  const plans = (rows.execution_plans ?? []).filter((plan) => plan.status === "approved" &&
    (!plan.start_date || String(plan.start_date) <= bounds.end) &&
    (!plan.end_date || String(plan.end_date) >= bounds.start));
  const latest = plans.map((plan) => (rows.quarterly_followups ?? []).filter((row) =>
    row.plan_id === plan.id && row.quarter_key === quarterKey)
    .sort((a, b) => Number(b.revision) - Number(a.revision))[0]).filter((row): row is SourceRow => Boolean(row));
  if (!latest.length || latest.length !== plans.length) failQuarter(quarterKey, "incomplete");
  const ids = latest.map((row) => String(row.id)).sort();
  const sourceFollowupsJson = canonicalJson(ids);
  const planVersionsJson = canonicalJson(plans.map((plan) => ({ id: plan.id, version: plan.version })));
  const kpiVersionsJson = canonicalJson(latest.map((row) => ({ id: row.kpi_id, version: row.kpi_version })));
  const snapshotJson = canonicalJson({ quarterKey, planningBaselineId: baseline.id,
    planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
    followups: latest.sort((a, b) => String(a.plan_id).localeCompare(String(b.plan_id))) });
  if (new TextEncoder().encode(snapshotJson).byteLength > 900_000) failQuarter(quarterKey, "period_too_large");
  const hash = await sha256(snapshotJson), id = crypto.randomUUID(), revision = expected + 1;
  const sql = `INSERT INTO followup_period_events
    (id, organization_id, cycle_id, quarter_key, revision, prior_id, status, planning_baseline_id,
     source_followups_json, snapshot_json, snapshot_sha256, rationale, decided_by_member_id, decided_by_user_id)
    SELECT ?, ?, ?, ?, ?, ?, 'closed', ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT COALESCE(MAX(revision), 0) FROM followup_period_events WHERE cycle_id = ? AND quarter_key = ?) = ?
      AND (SELECT id FROM planning_baselines WHERE cycle_id = ? ORDER BY version DESC LIMIT 1) = ?
      AND (SELECT COUNT(*) FROM execution_plans WHERE cycle_id = ? AND status = 'approved'
        AND (start_date IS NULL OR start_date = '' OR start_date <= ?)
        AND (end_date IS NULL OR end_date = '' OR end_date >= ?)) = ?
      AND NOT EXISTS (SELECT 1 FROM json_each(?) j LEFT JOIN execution_plans p
        ON p.id = json_extract(j.value, '$.id') AND p.cycle_id = ?
        AND p.version = json_extract(j.value, '$.version') AND p.status = 'approved' WHERE p.id IS NULL)
      AND NOT EXISTS (SELECT 1 FROM json_each(?) j LEFT JOIN kpi_specs k
        ON k.id = json_extract(j.value, '$.id') AND k.cycle_id = ?
        AND k.version = json_extract(j.value, '$.version') AND k.status = 'approved' WHERE k.id IS NULL)
      AND (SELECT COUNT(*) FROM quarterly_followups q WHERE q.cycle_id = ? AND q.quarter_key = ?
        AND q.id IN (SELECT value FROM json_each(?))
        AND q.revision = (SELECT MAX(q2.revision) FROM quarterly_followups q2
          WHERE q2.cycle_id = q.cycle_id AND q2.quarter_key = q.quarter_key AND q2.plan_id = q.plan_id)) = ?`;
  try {
    const result = await db.batch([
      db.prepare(sql).bind(id, actor.organizationId, cycle.id, quarterKey, revision, prior?.id ?? null,
        baseline.id, sourceFollowupsJson, snapshotJson, hash, rationale, actor.memberId, actor.user.userId,
        cycle.id, quarterKey, expected, cycle.id, baseline.id, cycle.id, bounds.end, bounds.start,
        plans.length, planVersionsJson, cycle.id, kpiVersionsJson, cycle.id,
        cycle.id, quarterKey, sourceFollowupsJson, ids.length),
      db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email,
        event_type, subject_type, subject_id, payload_json)
        SELECT ?, ?, ?, ?, ?, 'sprint10.followup_period.closed', 'followup_period', ?, ?
        WHERE EXISTS (SELECT 1 FROM followup_period_events WHERE id = ?)`)
        .bind(crypto.randomUUID(), actor.organizationId, cycle.id, actor.user.userId,
          actor.user.email.toLowerCase(), id, JSON.stringify({ quarterKey, revision, baselineId: baseline.id,
            sourceFollowupIds: ids, snapshotSha256: hash }), id),
    ]);
    if (result[0].meta.changes !== 1 || result[1].meta.changes !== 1) failQuarter(quarterKey, "stale");
  } catch (error) {
    if (/UNIQUE constraint|followup_period_event_invalid/.test(String(error))) failQuarter(quarterKey, "stale");
    throw error;
  }
  revalidatePath(path); revalidatePath("/modulos/seguimiento");
  redirect(`${path}?quarter=${encodeURIComponent(quarterKey)}&period_closed=${revision}`);
}

export async function reopenQuarter(form: FormData) {
  const { actor, db, cycle } = await directorContext();
  const quarterKey = String(form.get("quarter_key") ?? "").trim();
  const bounds = quarterBounds(quarterKey);
  if (!bounds || bounds.end < cycle.start_date || bounds.start > cycle.end_date) failQuarter(quarterKey, "period");
  const rationale = String(form.get("rationale") ?? "").trim();
  if (rationale.length < 20 || rationale.length > 2000) failQuarter(quarterKey, "reason");
  const organization = await db.prepare("SELECT name FROM organizations WHERE id = ?")
    .bind(actor.organizationId).first<{ name: string }>();
  if (!organization || !validRationale(rationale, organization.name.includes(demoMarker))) failQuarter(quarterKey, "reason");
  const expected = expectedPeriodRevision(form, quarterKey);
  const prior = await db.prepare("SELECT id, revision, status FROM followup_period_events WHERE cycle_id = ? AND quarter_key = ? ORDER BY revision DESC LIMIT 1")
    .bind(cycle.id, quarterKey).first<{ id: string; revision: number; status: string }>();
  if (!prior || prior.revision !== expected || prior.status !== "closed") failQuarter(quarterKey, "stale");
  const id = crypto.randomUUID(), revision = expected + 1;
  try {
    const result = await db.batch([
      db.prepare(`INSERT INTO followup_period_events
        (id, organization_id, cycle_id, quarter_key, revision, prior_id, status, rationale,
         decided_by_member_id, decided_by_user_id)
        SELECT ?, ?, ?, ?, ?, ?, 'reopened', ?, ?, ?
        WHERE (SELECT id FROM followup_period_events WHERE cycle_id = ? AND quarter_key = ?
          ORDER BY revision DESC LIMIT 1) = ?`)
        .bind(id, actor.organizationId, cycle.id, quarterKey, revision, prior.id, rationale,
          actor.memberId, actor.user.userId, cycle.id, quarterKey, prior.id),
      db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email,
        event_type, subject_type, subject_id, payload_json)
        SELECT ?, ?, ?, ?, ?, 'sprint10.followup_period.reopened', 'followup_period', ?, ?
        WHERE EXISTS (SELECT 1 FROM followup_period_events WHERE id = ?)`)
        .bind(crypto.randomUUID(), actor.organizationId, cycle.id, actor.user.userId,
          actor.user.email.toLowerCase(), id, JSON.stringify({ quarterKey, revision, priorId: prior.id,
            rationale }), id),
    ]);
    if (result[0].meta.changes !== 1 || result[1].meta.changes !== 1) failQuarter(quarterKey, "stale");
  } catch (error) {
    if (/UNIQUE constraint|followup_period_event_invalid/.test(String(error))) failQuarter(quarterKey, "stale");
    throw error;
  }
  revalidatePath(path); revalidatePath("/modulos/seguimiento");
  redirect(`${path}?quarter=${encodeURIComponent(quarterKey)}&period_reopened=${revision}`);
}
