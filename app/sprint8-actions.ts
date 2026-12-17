"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { getCurrentCycle } from "@/lib/workspace";
import { getQuarterlyFollowups, type AnnualReview } from "@/lib/sprint8";
import { canDecideAnnual, canObserveAnnual, canWriteSprint8, quarterBounds, validAnnualPeriod, validMeasurement,
  type MilestoneCheck } from "@/lib/sprint8-policy.mts";
import type { ExecutionPlan, KpiSpec } from "@/lib/sprint7";

const followPath = "/modulos/seguimiento";
const reviewPath = "/modulos/revision";
const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
function destination(path: string, key: string, value: string, anchor = "") {
  const url = new URL(path, "https://qa.invalid");
  url.searchParams.set(key, value);
  return `${url.pathname}${url.search}${anchor}`;
}
function fail(path: string, code: string): never { redirect(destination(path, "error", code)); }
function expectedRevision(form: FormData, path: string): number {
  const raw = field(form, "expected_revision");
  if (!/^(0|[1-9]\d*)$/.test(raw)) fail(path, "stale");
  return Number(raw);
}
function limited(value: string, max: number) { return value.length <= max; }

async function context(path: string, allowConsultant = false) {
  const actor = await getActor();
  if (!actor?.organizationId || !actor.memberId) fail(path, "permission");
  const db = getD1();
  const member = await db.prepare("SELECT role, status, is_leader, is_director FROM members WHERE id = ? AND organization_id = ?")
    .bind(actor.memberId, actor.organizationId).first<{ role: string; status: string; is_leader: number; is_director: number }>();
  if (!member || !(allowConsultant ? canObserveAnnual(member) : canWriteSprint8(member))) fail(path, "permission");
  const cycle = await getCurrentCycle(actor.organizationId);
  if (!cycle) fail(path, "source");
  const progress = await db.prepare("SELECT module_slug, status FROM module_progress WHERE cycle_id = ? AND module_slug IN ('ejecucion', 'kpis')")
    .bind(cycle.id).all<{ module_slug: string; status: string }>();
  if (!["ejecucion", "kpis"].every((slug) => progress.results?.some((row) => row.module_slug === slug && row.status === "approved")))
    fail(path, "source");
  return { actor, db, member, cycle };
}

async function evidence(ctx: Awaited<ReturnType<typeof context>>, form: FormData, path: string) {
  const provenance = field(form, "provenance");
  if (!["simulated", "real"].includes(provenance)) fail(path, "invalid");
  const note = field(form, "evidence_note"), id = field(form, "evidence_id");
  if (!limited(note, 1500)) fail(path, "invalid");
  const entries: Array<{ type: string; id?: string; note?: string }> = [];
  if (id) {
    const exists = await ctx.db.prepare("SELECT id FROM evidence_files WHERE id = ? AND cycle_id = ? AND organization_id = ?")
      .bind(id, ctx.cycle.id, ctx.actor.organizationId).first();
    if (!exists) fail(path, "evidence");
    entries.push({ type: "file", id });
  }
  if (note) entries.push({ type: "note", note });
  if (provenance === "real" && !id) fail(path, "evidence");
  if (provenance === "simulated" && !note.includes("[SIMULADO PARA PRUEBA]")) fail(path, "evidence");
  return { provenance, evidenceJson: JSON.stringify(entries) };
}

async function audit(ctx: Awaited<ReturnType<typeof context>>, event: string, type: string, id: string, payload: unknown) {
  await ctx.db.prepare("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id, payload_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), ctx.actor.organizationId, ctx.cycle.id, ctx.actor.user.userId,
      ctx.actor.user.email.toLowerCase(), event, type, id, JSON.stringify(payload)).run();
}

function refresh(path: string, anchor: string): never {
  revalidatePath("/"); revalidatePath(new URL(path, "https://qa.invalid").pathname);
  redirect(destination(path, "saved", "1", anchor));
}

async function insertCurrent(db: D1Database, sql: string, values: unknown[], path: string): Promise<void> {
  try {
    const result = await db.prepare(sql).bind(...values).run();
    if (result.meta.changes !== 1) fail(path, "stale");
  } catch (error) {
    if (String(error).includes("UNIQUE constraint")) fail(path, "stale");
    if (String(error).includes("followup_period_closed")) fail(path, "locked");
    throw error;
  }
}

export async function saveQuarterlyFollowup(form: FormData) {
  const ctx = await context(followPath);
  const planId = field(form, "plan_id"), quarterKey = field(form, "quarter_key");
  const bounds = quarterBounds(quarterKey);
  const periodPath = bounds ? `${followPath}?quarter=${encodeURIComponent(quarterKey)}` : followPath;
  if (!bounds || bounds.end < ctx.cycle.start_date || bounds.start > ctx.cycle.end_date) fail(periodPath, "period");
  const plan = await ctx.db.prepare("SELECT * FROM execution_plans WHERE id = ? AND cycle_id = ? AND status = 'approved'")
    .bind(planId, ctx.cycle.id).first<ExecutionPlan>();
  if (!plan) fail(periodPath, "source");
  const spec = await ctx.db.prepare("SELECT * FROM kpi_specs WHERE objective_id = ? AND cycle_id = ? AND status = 'approved'")
    .bind(plan.objective_id, ctx.cycle.id).first<KpiSpec>();
  const expected = expectedRevision(form, periodPath);
  const prior = await ctx.db.prepare("SELECT id, revision FROM quarterly_followups WHERE cycle_id = ? AND plan_id = ? AND quarter_key = ? ORDER BY revision DESC LIMIT 1")
    .bind(ctx.cycle.id, plan.id, quarterKey).first<{ id: string; revision: number }>();
  if ((prior?.revision ?? 0) !== expected) fail(periodPath, "stale");
  const correctionReason = field(form, "correction_reason");
  if (expected && (correctionReason.length < 10 || !limited(correctionReason, 1000))) fail(periodPath, "reason");
  if (expected && field(form, "reviewed_all_fields") !== "yes") fail(periodPath, "review");
  const measurement = field(form, "measurement"), measuredDenominator = field(form, "measured_denominator");
  if (measurement && (!spec || !validMeasurement(measurement)) ||
    measuredDenominator && !validMeasurement(measuredDenominator)) fail(periodPath, "invalid");
  const progressNote = field(form, "progress_note"), deviations = field(form, "deviations"),
    blockers = field(form, "blockers"), externalChanges = field(form, "external_changes"),
    proposedDecision = field(form, "proposed_decision"), correctiveAction = field(form, "corrective_action"),
    correctiveObjective = field(form, "corrective_objective");
  if (progressNote.length < 10 || [progressNote, deviations, blockers, externalChanges,
    proposedDecision, correctiveAction, correctiveObjective].some((v) => !limited(v, 2000)) ||
    Boolean(correctiveAction) !== Boolean(correctiveObjective)) fail(periodPath, "invalid");
  let milestones: { date: string; name: string }[];
  try { milestones = JSON.parse(plan.milestones_json) as { date: string; name: string }[]; }
  catch { fail(periodPath, "source"); }
  if (!Array.isArray(milestones)) fail(periodPath, "source");
  const checks: MilestoneCheck[] = milestones.filter((m) => m.date <= bounds.end).map((m, index) => ({
    date: m.date, name: m.name,
    result: field(form, `milestone_result_${index}`) === "completed" ? "completed" : "pending",
    evidence: field(form, `milestone_evidence_${index}`),
  }));
  if (checks.some((c) => !limited(c.evidence, 1000) || c.result === "completed" && !c.evidence)) fail(periodPath, "evidence");
  const proof = await evidence(ctx, form, periodPath);
  if (proof.provenance === "real" && (spec?.source.includes("[SIMULADO PARA PRUEBA]") ||
    plan.resources.includes("[SIMULADO PARA PRUEBA]"))) fail(periodPath, "evidence");
  const id = crypto.randomUUID();
  const planSnapshot = JSON.stringify({ end_date: plan.end_date, milestones_json: plan.milestones_json });
  const kpiRule = spec ? JSON.stringify({ status: spec.status, formula: spec.formula,
    denominator: spec.denominator, requires_denominator: spec.requires_denominator,
    source: spec.source, baseline: spec.baseline, target: spec.target, frequency: spec.frequency,
    responsible_member_id: spec.responsible_member_id, direction: spec.direction,
    tolerance: spec.tolerance, tolerance_rationale: spec.tolerance_rationale }) : "{}";
  await insertCurrent(ctx.db, `INSERT INTO quarterly_followups
    (id, cycle_id, plan_id, quarter_key, revision, prior_id, plan_version, plan_snapshot_json,
     kpi_id, kpi_version, kpi_rule_json, measurement, measured_denominator, progress_note,
     milestone_checks_json, deviations, blockers, external_changes, proposed_decision,
     corrective_action, corrective_objective, evidence_json, provenance, correction_reason, actor_user_id)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT COALESCE(MAX(revision), 0) FROM quarterly_followups WHERE cycle_id = ? AND plan_id = ? AND quarter_key = ?) = ?
      AND EXISTS (SELECT 1 FROM execution_plans WHERE id = ? AND cycle_id = ? AND version = ? AND status = 'approved')
      AND (? IS NULL OR EXISTS (SELECT 1 FROM kpi_specs WHERE id = ? AND cycle_id = ? AND version = ? AND status = 'approved'))`,
    [id, ctx.cycle.id, plan.id, quarterKey, expected + 1, prior?.id ?? null, plan.version, planSnapshot,
      spec?.id ?? null, spec?.version ?? null, kpiRule, measurement, measuredDenominator, progressNote,
      JSON.stringify(checks), deviations, blockers, externalChanges, proposedDecision, correctiveAction,
      correctiveObjective, proof.evidenceJson, proof.provenance, correctionReason, ctx.actor.user.userId,
      ctx.cycle.id, plan.id, quarterKey, expected, plan.id, ctx.cycle.id, plan.version,
      spec?.id ?? null, spec?.id ?? null, ctx.cycle.id, spec?.version ?? null], periodPath);
  await audit(ctx, expected ? "sprint8.followup.corrected" : "sprint8.followup.created", "quarterly_followup", id,
    { quarterKey, planId, revision: expected + 1, priorId: prior?.id ?? null, provenance: proof.provenance });
  refresh(periodPath, `#followup-${plan.id}`);
}

async function annualContext(form: FormData, path: string) {
  const ctx = await context(path);
  const start = field(form, "period_start"), end = field(form, "period_end");
  if (!validAnnualPeriod(start, end) || start < ctx.cycle.start_date || end > ctx.cycle.end_date) fail(path, "period");
  const expected = expectedRevision(form, path);
  const prior = await ctx.db.prepare("SELECT * FROM annual_reviews WHERE cycle_id = ? AND period_start = ? ORDER BY revision DESC LIMIT 1")
    .bind(ctx.cycle.id, start).first<AnnualReview>();
  if ((prior?.revision ?? 0) !== expected || prior && prior.period_end !== end) fail(path, "stale");
  return { ...ctx, start, end, expected, prior };
}

async function insertAnnual(ctx: Awaited<ReturnType<typeof annualContext>>, status: "draft" | "approved",
  data: { summary: string; contextChanges: string; proposedDecision: string; measures: string;
    evidenceJson: string; sourceFollowupsJson: string; provenance: string; reason: string },
  expectedObservationCount: number | null = null, expectedFollowupCount: number | null = null) {
  const id = crypto.randomUUID();
  await insertCurrent(ctx.db, `INSERT INTO annual_reviews
    (id, cycle_id, period_start, period_end, revision, prior_id, status, summary, context_changes,
     proposed_decision, measures, evidence_json, source_followups_json, provenance, correction_reason, actor_user_id)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT COALESCE(MAX(revision), 0) FROM annual_reviews WHERE cycle_id = ? AND period_start = ?) = ?
      AND (? IS NULL OR (SELECT COUNT(*) FROM annual_review_observations WHERE review_id = ?) = ?)
      AND (? IS NULL OR (SELECT COUNT(*) FROM quarterly_followups WHERE cycle_id = ?) = ?)`,
    [id, ctx.cycle.id, ctx.start, ctx.end, ctx.expected + 1, ctx.prior?.id ?? null, status,
      data.summary, data.contextChanges, data.proposedDecision, data.measures, data.evidenceJson,
      data.sourceFollowupsJson, data.provenance, data.reason, ctx.actor.user.userId,
      ctx.cycle.id, ctx.start, ctx.expected, expectedObservationCount,
      ctx.prior?.id ?? null, expectedObservationCount,
      expectedFollowupCount, ctx.cycle.id, expectedFollowupCount], reviewPath);
  await audit(ctx, `sprint8.annual.${status === "approved" ? "approved" : ctx.prior?.status === "approved" ? "reopened" : "saved"}`,
    "annual_review", id, { periodStart: ctx.start, periodEnd: ctx.end, revision: ctx.expected + 1,
      priorId: ctx.prior?.id ?? null, status, provenance: data.provenance });
  refresh(reviewPath, "#annual-review");
}

export async function saveAnnualReview(form: FormData) {
  const ctx = await annualContext(form, reviewPath);
  if (ctx.prior?.status === "approved") fail(reviewPath, "locked");
  const summary = field(form, "summary"), contextChanges = field(form, "context_changes"),
    proposedDecision = field(form, "proposed_decision"), measures = field(form, "measures"),
    reason = field(form, "correction_reason");
  if (summary.length < 20 || [summary, contextChanges, proposedDecision, measures].some((v) => !limited(v, 3000)) ||
    ctx.expected && reason.length < 10 || !limited(reason, 1000)) fail(reviewPath, "invalid");
  const proof = await evidence(ctx, form, reviewPath);
  const followups = await getQuarterlyFollowups(ctx.cycle.id);
  const latest = new Map<string, string>();
  for (const item of followups) {
    const bounds = quarterBounds(item.quarter_key);
    if (bounds && bounds.end >= ctx.start && bounds.end <= ctx.end) {
      const key = `${item.plan_id}:${item.quarter_key}`;
      if (!latest.has(key)) latest.set(key, item.id);
    }
  }
  if (followups.some((item) => [...latest.values()].includes(item.id) && item.provenance !== proof.provenance))
    fail(reviewPath, "evidence");
  await insertAnnual(ctx, "draft", { summary, contextChanges, proposedDecision, measures,
    evidenceJson: proof.evidenceJson, sourceFollowupsJson: JSON.stringify([...latest.values()]),
    provenance: proof.provenance, reason });
}

export async function addAnnualObservation(form: FormData) {
  const ctx = await context(reviewPath, true);
  const reviewId = field(form, "review_id"), expected = expectedRevision(form, reviewPath);
  const review = await ctx.db.prepare("SELECT * FROM annual_reviews WHERE id = ? AND cycle_id = ?")
    .bind(reviewId, ctx.cycle.id).first<AnnualReview>();
  if (!review || review.status !== "draft" || review.revision !== expected) fail(reviewPath, "stale");
  const observation = field(form, "observation");
  if (observation.length < 20 || !limited(observation, 2000)) fail(reviewPath, "invalid");
  const proof = await evidence(ctx, form, reviewPath);
  if (proof.provenance !== review.provenance) fail(reviewPath, "evidence");
  const id = crypto.randomUUID();
  await insertCurrent(ctx.db, `INSERT INTO annual_review_observations
    (id, cycle_id, review_id, actor_user_id, actor_role, observation, evidence_json, provenance)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?
    WHERE EXISTS (SELECT 1 FROM annual_reviews WHERE id = ? AND cycle_id = ? AND revision = ?
      AND status = 'draft' AND id = (SELECT id FROM annual_reviews WHERE cycle_id = ? AND period_start = ? ORDER BY revision DESC LIMIT 1))`,
    [id, ctx.cycle.id, review.id, ctx.actor.user.userId, ctx.member.role, observation,
      proof.evidenceJson, proof.provenance, review.id, ctx.cycle.id, expected,
      ctx.cycle.id, review.period_start], reviewPath);
  await audit(ctx, "sprint8.annual.observed", "annual_review_observation", id,
    { reviewId, revision: expected, role: ctx.member.role, provenance: proof.provenance });
  refresh(reviewPath, "#annual-observations");
}

export async function approveAnnualReview(form: FormData) {
  const ctx = await annualContext(form, reviewPath);
  if (!canDecideAnnual(ctx.member)) fail(reviewPath, "permission");
  if (!ctx.prior || ctx.prior.status !== "draft") fail(reviewPath, "locked");
  const reason = field(form, "decision_rationale");
  const expectedObservations = field(form, "expected_observation_count");
  if (!/^(0|[1-9]\d*)$/.test(expectedObservations)) fail(reviewPath, "stale");
  const observations = await ctx.db.prepare("SELECT COUNT(*) AS count FROM annual_review_observations WHERE review_id = ?")
    .bind(ctx.prior.id).first<{ count: number }>();
  if ((observations?.count ?? 0) !== Number(expectedObservations)) fail(reviewPath, "observations_changed");
  const linked = JSON.parse(ctx.prior.source_followups_json) as string[];
  if (reason.length < 20 || !limited(reason, 2000) || !ctx.prior.proposed_decision.trim() ||
    linked.length === 0) fail(reviewPath, "invalid");
  const current = new Map<string, string>();
  for (const row of await getQuarterlyFollowups(ctx.cycle.id)) {
    const bounds = quarterBounds(row.quarter_key);
    const key = `${row.plan_id}:${row.quarter_key}`;
    if (bounds && bounds.end >= ctx.start && bounds.end <= ctx.end && !current.has(key)) current.set(key, row.id);
  }
  if (linked.length !== current.size || linked.some((id) => ![...current.values()].includes(id))) fail(reviewPath, "stale");
  // A quarterly correction arriving between the source check and this INSERT
  // must invalidate the director's open decision form.
  const followupCount = await ctx.db.prepare("SELECT COUNT(*) AS count FROM quarterly_followups WHERE cycle_id = ?")
    .bind(ctx.cycle.id).first<{ count: number }>();
  await insertAnnual(ctx, "approved", { summary: ctx.prior.summary, contextChanges: ctx.prior.context_changes,
    proposedDecision: ctx.prior.proposed_decision, measures: ctx.prior.measures,
    evidenceJson: ctx.prior.evidence_json, sourceFollowupsJson: ctx.prior.source_followups_json,
    provenance: ctx.prior.provenance, reason }, Number(expectedObservations), followupCount?.count ?? 0);
}

export async function reopenAnnualReview(form: FormData) {
  const ctx = await annualContext(form, reviewPath);
  if (!canDecideAnnual(ctx.member)) fail(reviewPath, "permission");
  if (!ctx.prior || ctx.prior.status !== "approved") fail(reviewPath, "locked");
  const reason = field(form, "reopen_reason");
  if (reason.length < 20 || !limited(reason, 2000)) fail(reviewPath, "reason");
  await insertAnnual(ctx, "draft", { summary: ctx.prior.summary, contextChanges: ctx.prior.context_changes,
    proposedDecision: ctx.prior.proposed_decision, measures: ctx.prior.measures,
    evidenceJson: ctx.prior.evidence_json, sourceFollowupsJson: ctx.prior.source_followups_json,
    provenance: ctx.prior.provenance, reason });
}
