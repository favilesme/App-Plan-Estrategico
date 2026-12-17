import { quarterBounds, validMeasurement } from "./sprint8-policy.mts";
import { reviewVoteState, sameReviewSource } from "./sprint6-review-policy.mts";
import { sprint7ReviewBlockers, sprint7ReviewSubject, sprint7ReviewTokens,
  type ReviewPackage } from "./sprint7-review-policy.mts";

export type SourceRow = Record<string, unknown>;
export type SourceRows = Record<string, SourceRow[]>;
export type PlanningBaselineRecord = SourceRow & { id: string; organization_id: string; cycle_id: string;
  version: number; snapshot_json: string; snapshot_sha256: string; manifest_json: string };

export function planningSnapshotRows(rows: SourceRows): SourceRows {
  return Object.fromEntries(Object.entries(rows).filter(([table]) => ![
    "quarterly_followups", "annual_reviews", "annual_review_observations", "members"].includes(table)));
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => item && typeof item === "object" && !Array.isArray(item) ?
    Object.fromEntries(Object.entries(item).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : item);
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function sha256Bytes(value: Uint8Array): Promise<string> {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  const digest = await crypto.subtle.digest("SHA-256", copy);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function exportObjectKeyMatches(report: SourceRow): boolean {
  if (report.report_type !== "planning" && report.report_type !== "followup") return false;
  return report.r2_key === `reports/${report.organization_id}/${report.cycle_id}/${report.report_type}/${report.source_id}/${report.id}.pdf`;
}

export const PLANNING_MODULES = ["organizacion", "diagnostico", "analisis-interno", "analisis-externo",
  "foda", "formulacion", "porter", "objetivos", "iniciativas", "ejecucion", "kpis"] as const;

// These are source families captured by the app, not proposed company fields.
export const REQUIRED_PLANNING_SOURCES = ["project_profiles", "philosophy_answers", "philosophy_statements",
  "value_behaviors", "diagnostic_inputs", "foda_sets", "foda_factors", "foda_set_snapshots",
  "foda_matrix_versions", "strategic_action_sets", "strategic_actions", "mdep_assessments",
  "mdep_direction_briefs", "strategic_objectives", "strategic_initiatives", "execution_plans",
  "kpi_specs", "budget_entries", "area_scorecards"] as const;

export const SOURCE_LABELS: Record<string, string> = {
  project_profiles: "alcance, calendario y fuentes del proyecto",
  philosophy_answers: "respuestas de filosofía",
  philosophy_statements: "declaraciones de filosofía",
  value_behaviors: "valores y conductas",
  diagnostic_inputs: "diagnóstico con fuentes",
  foda_sets: "conjunto FODA",
  foda_factors: "factores FODA",
  foda_set_snapshots: "versión congelada del FODA",
  foda_matrix_versions: "matriz FODA versionada",
  strategic_action_sets: "conjunto de acciones estratégicas",
  strategic_actions: "acciones estratégicas",
  mdep_assessments: "evaluación MDEP",
  mdep_direction_briefs: "análisis de alternativas MDEP",
  strategic_objectives: "objetivos estratégicos",
  strategic_initiatives: "iniciativas estratégicas",
  execution_plans: "planes de ejecución",
  kpi_specs: "definiciones KPI",
  budget_entries: "presupuesto previsto",
  area_scorecards: "cuadros de mando por área",
};
const MODULE_LABELS: Record<string, string> = { organizacion: "información de la empresa",
  diagnostico: "diagnóstico estratégico", "analisis-interno": "análisis interno",
  "analisis-externo": "análisis externo", foda: "FODA", formulacion: "formulación estratégica",
  porter: "estrategia competitiva", objetivos: "objetivos estratégicos", iniciativas: "iniciativas",
  ejecucion: "plan de ejecución", kpis: "KPI" };

const string = (value: unknown) => String(value ?? "").trim();
const number = (value: unknown) => Number(value ?? 0);

export function planningIssues(organization: SourceRow, cycle: SourceRow, rows: SourceRows): string[] {
  const issues: string[] = [];
  if (!string(organization.id) || !string(organization.name) || !string(organization.sector))
    issues.push("[FALTA] Nombre o sector de la organización registrada.");
  if (!string(cycle.id) || string(cycle.organization_id) !== string(organization.id) ||
    !string(cycle.name) || !string(cycle.start_date) || !string(cycle.end_date) || !string(cycle.methodology_version))
    issues.push("[FALTA] Identidad, fechas o metodología del ciclo.");
  for (const slug of PLANNING_MODULES) {
    if (!(rows.module_progress ?? []).some((row) => row.module_slug === slug && row.status === "approved"))
      issues.push(`[FALTA] Aprobación del módulo ${MODULE_LABELS[slug]}.`);
  }
  for (const table of REQUIRED_PLANNING_SOURCES) {
    if (!(rows[table] ?? []).length) issues.push(`[FALTA] Información de ${SOURCE_LABELS[table]}.`);
  }
  const profile = (rows.project_profiles ?? [])[0];
  if (profile && (!string(profile.scope) || !string(profile.calendar_notes) ||
    !string(profile.primary_sources) && !string(profile.secondary_sources)))
    issues.push("[FALTA] Alcance, calendario o fuentes declaradas del proyecto.");
  if (!(rows.approvals ?? []).some((row) => row.gate_key === "sprint7.demo.final" && row.status === "approved"))
    issues.push("[FALTA] Aprobación final del conjunto Sprint 7; no equivale a línea base.");
  if (!(rows.foda_matrix_versions ?? []).some((row) => row.status === "approved" &&
    (rows.foda_set_snapshots ?? []).some((snapshot) => snapshot.id === row.source_snapshot_id)))
    issues.push("[FALTA] Matriz FODA aprobada y vinculada a su snapshot congelado.");
  if (!(rows.mdep_assessments ?? []).some((row) => row.status === "approved" &&
    string(row.choice_direction) && string(row.choice_rationale)))
    issues.push("[FALTA] Elección humana MDEP aprobada y fundamentada.");
  for (const table of ["strategic_objectives", "strategic_initiatives", "execution_plans", "kpi_specs", "budget_entries", "area_scorecards"])
    if ((rows[table] ?? []).some((row) => row.status !== "approved"))
      issues.push(`[FALTA] Resolver borradores o estados no aprobados en ${SOURCE_LABELS[table]}.`);
  return issues;
}

export async function planningApprovalIssues(organization: SourceRow, cycle: SourceRow,
  rows: SourceRows): Promise<string[]> {
  const issues = planningIssues(organization, cycle, rows);
  const packet = { cycle, objectives: rows.strategic_objectives ?? [],
    initiatives: rows.strategic_initiatives ?? [], plans: rows.execution_plans ?? [],
    kpis: rows.kpi_specs ?? [], budgets: rows.budget_entries ?? [],
    areas: rows.area_scorecards ?? [], members: rows.members ?? [] } as unknown as ReviewPackage;
  if (sprint7ReviewBlockers(packet).length)
    issues.push("[FALTA] Integridad del conjunto final de objetivos, planes, KPI y presupuesto del piloto sintético.");
  const tokens = sprint7ReviewTokens(packet);
  const subject = await sprint7ReviewSubject(string(cycle.id), tokens);
  const approvals = (rows.approvals ?? []).filter((row) => row.subject_id === subject);
  const final = approvals.find((row) => row.gate_key === "sprint7.demo.final" &&
    row.status === "approved" && row.methodology_version === cycle.methodology_version);
  const review = approvals.find((row) => row.gate_key === "sprint7.demo.review" && row.status === "approved");
  const votes = reviewVoteState(
    approvals.filter((row) => row.gate_key === "sprint7.demo.vote") as unknown as Parameters<typeof reviewVoteState>[0],
    (rows.members ?? []) as unknown as Parameters<typeof reviewVoteState>[1]);
  if (!final || !review || !votes.ready ||
    !sameReviewSource(string(review?.source_ids_json), tokens, votes.current.map((vote) => vote.id)) ||
    !sameReviewSource(string(final?.source_ids_json), tokens, [string(review?.id)]))
    issues.push("[FALTA] Puerta final, revisión consultiva y votos vigentes para estas versiones exactas.");
  return issues;
}

export type SourceManifestEntry = { table: string; id: string; version: string; status: string; createdAt: string };
export function planningManifest(rows: SourceRows): SourceManifestEntry[] {
  return Object.entries(planningSnapshotRows(rows))
    .flatMap(([table, items]) => items.map((row) => {
      const versions = [["version", "v"], ["set_version", "lista"],
        ["matrix_version", "matriz"], ["revision", "rev"]] as const;
      return { table, id: string(row.id), version: versions.filter(([key]) => row[key] != null)
        .map(([key, label]) => `${label}${row[key]}`).join("/") || "sin columna de versión",
      status: string(row.status || "registrado"), createdAt: string(row.updated_at ?? row.created_at ?? row.frozen_at) };
    }))
    .sort((a, b) => a.table.localeCompare(b.table) || a.id.localeCompare(b.id));
}

export async function planningBaselineIntegrity(baseline: SourceRow): Promise<boolean> {
  const snapshotJson = string(baseline.snapshot_json);
  const manifestJson = string(baseline.manifest_json);
  if (!snapshotJson || !manifestJson || !/^[a-f0-9]{64}$/.test(string(baseline.snapshot_sha256))) return false;
  let snapshot: SourceRows;
  try {
    const parsed: unknown = JSON.parse(snapshotJson);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
    snapshot = parsed as SourceRows;
  } catch { return false; }
  if (!Array.isArray(snapshot.organizations) || snapshot.organizations.length !== 1 ||
    !Array.isArray(snapshot.strategy_cycles) || snapshot.strategy_cycles.length !== 1 ||
    string(snapshot.organizations[0]?.id) !== string(baseline.organization_id) ||
    string(snapshot.strategy_cycles[0]?.id) !== string(baseline.cycle_id) ||
    string(snapshot.strategy_cycles[0]?.organization_id) !== string(baseline.organization_id)) return false;
  try {
    if (canonicalJson(snapshot) !== snapshotJson ||
      canonicalJson(planningSnapshotRows(snapshot)) !== snapshotJson ||
      canonicalJson(planningManifest(snapshot)) !== manifestJson) return false;
  } catch { return false; }
  return await sha256(snapshotJson) === string(baseline.snapshot_sha256);
}

// A stored snapshot can be technically intact without being a decision by
// direction (for example, an isolated QA fixture). Keep that distinction at
// the report eligibility boundary.
export function planningBaselineApprovalRecorded(baseline: SourceRow, audit: SourceRow | null): boolean {
  if (!audit || string(audit.event_type) !== "sprint10.planning_baseline.approved" ||
    string(audit.subject_type) !== "planning_baseline" ||
    string(audit.subject_id) !== string(baseline.id) ||
    string(audit.organization_id) !== string(baseline.organization_id) ||
    string(audit.cycle_id) !== string(baseline.cycle_id) ||
    !string(baseline.approved_by_user_id) ||
    string(audit.actor_user_id) !== string(baseline.approved_by_user_id)) return false;
  try {
    const payload: unknown = JSON.parse(string(audit.payload_json));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
    const data = payload as SourceRow;
    return number(data.version) === number(baseline.version) &&
      string(data.snapshotSha256) === string(baseline.snapshot_sha256) &&
      string(data.priorId) === string(baseline.prior_id);
  } catch { return false; }
}

export function followupPeriodCloseRecorded(event: SourceRow, audit: SourceRow | null): boolean {
  if (!audit || string(event.status) !== "closed" ||
    string(audit.event_type) !== "sprint10.followup_period.closed" ||
    string(audit.subject_type) !== "followup_period" ||
    string(audit.subject_id) !== string(event.id) ||
    string(audit.organization_id) !== string(event.organization_id) ||
    string(audit.cycle_id) !== string(event.cycle_id) ||
    string(audit.actor_user_id) !== string(event.decided_by_user_id)) return false;
  try {
    const payload = JSON.parse(string(audit.payload_json)) as SourceRow;
    const ids = JSON.parse(string(event.source_followups_json)) as unknown;
    return string(payload.quarterKey) === string(event.quarter_key) &&
      number(payload.revision) === number(event.revision) &&
      string(payload.baselineId) === string(event.planning_baseline_id) &&
      string(payload.snapshotSha256) === string(event.snapshot_sha256) &&
      Array.isArray(ids) && canonicalJson(payload.sourceFollowupIds) === canonicalJson(ids);
  } catch { return false; }
}

// Validate the exact closed revision requested for a historical cut. Reopening
// does not rewrite an earlier closed event, and later followups are irrelevant.
export async function closedPeriodIntegrity(event: SourceRow, baseline: SourceRow): Promise<boolean> {
  if (string(event.status) !== "closed" || !await planningBaselineIntegrity(baseline) ||
    string(event.organization_id) !== string(baseline.organization_id) ||
    string(event.cycle_id) !== string(baseline.cycle_id) ||
    string(event.planning_baseline_id) !== string(baseline.id) ||
    !/^[a-f0-9]{64}$/.test(string(event.snapshot_sha256))) return false;
  const snapshotJson = string(event.snapshot_json);
  const sourceJson = string(event.source_followups_json);
  if (!snapshotJson || !sourceJson) return false;
  try {
    const snapshot: unknown = JSON.parse(snapshotJson);
    const sources: unknown = JSON.parse(sourceJson);
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot) || !Array.isArray(sources)) return false;
    const data = snapshot as SourceRow;
    if (canonicalJson(data) !== snapshotJson ||
      string(data.quarterKey) !== string(event.quarter_key) || !quarterBounds(string(event.quarter_key)) ||
      string(data.planningBaselineId) !== string(baseline.id) ||
      number(data.planningBaselineVersion) !== number(baseline.version) ||
      string(data.planningBaselineSha256) !== string(baseline.snapshot_sha256) ||
      !Array.isArray(data.followups) || data.followups.length === 0) return false;
    const followups = data.followups as unknown[];
    if (followups.some((item) => !item || typeof item !== "object" || Array.isArray(item) ||
      !string((item as SourceRow).id) || !string((item as SourceRow).plan_id) ||
      string((item as SourceRow).cycle_id) !== string(event.cycle_id) ||
      string((item as SourceRow).quarter_key) !== string(event.quarter_key))) return false;
    const ids = followups.map((item) => string((item as SourceRow).id)).sort();
    const planIds = followups.map((item) => string((item as SourceRow).plan_id));
    if (new Set(ids).size !== ids.length || new Set(planIds).size !== planIds.length ||
      canonicalJson(ids) !== sourceJson) return false;
    const baselineRows = JSON.parse(string(baseline.snapshot_json)) as SourceRows;
    const bounds = quarterBounds(string(event.quarter_key));
    if (!bounds) return false;
    const plans = (baselineRows.execution_plans ?? []).filter((plan) => plan.status === "approved" &&
      (!string(plan.start_date) || string(plan.start_date) <= bounds.end) &&
      (!string(plan.end_date) || string(plan.end_date) >= bounds.start));
    if (!plans.length || plans.length !== followups.length) return false;
    for (const item of followups) {
      const row = item as SourceRow;
      const plan = plans.find((candidate) => candidate.id === row.plan_id);
      if (!plan || number(row.plan_version) !== number(plan.version)) return false;
      const planned = { end_date: plan.end_date, milestones_json: plan.milestones_json };
      if (canonicalJson(JSON.parse(string(row.plan_snapshot_json))) !== canonicalJson(planned)) return false;
      const spec = (baselineRows.kpi_specs ?? []).find((candidate) => candidate.id === row.kpi_id &&
        candidate.objective_id === plan.objective_id && candidate.status === "approved");
      if (!spec || number(row.kpi_version) !== number(spec.version)) return false;
      const rule = { status: spec.status, formula: spec.formula, denominator: spec.denominator,
        requires_denominator: spec.requires_denominator, source: spec.source, baseline: spec.baseline,
        target: spec.target, frequency: spec.frequency, responsible_member_id: spec.responsible_member_id,
        direction: spec.direction, tolerance: spec.tolerance, tolerance_rationale: spec.tolerance_rationale };
      if (canonicalJson(JSON.parse(string(row.kpi_rule_json))) !== canonicalJson(rule)) return false;
    }
  } catch { return false; }
  return await sha256(snapshotJson) === string(event.snapshot_sha256);
}

export function quarterIssues(quarterKey: string, cycle: SourceRow, rows: SourceRows): string[] {
  const issues: string[] = [];
  const bounds = quarterBounds(quarterKey);
  if (!bounds || bounds.end < string(cycle.start_date) || bounds.start > string(cycle.end_date))
    return ["[FALTA] Trimestre válido dentro del ciclo."];
  const plans = (rows.execution_plans ?? []).filter((row) => row.status === "approved" &&
    (!string(row.start_date) || string(row.start_date) <= bounds.end) &&
    (!string(row.end_date) || string(row.end_date) >= bounds.start));
  if (!plans.length) issues.push("[FALTA] Planes aprobados para el trimestre.");
  const followups = (rows.quarterly_followups ?? []).filter((row) => row.quarter_key === quarterKey);
  for (const plan of plans) {
    const revisions = followups.filter((row) => row.plan_id === plan.id).sort((a, b) => number(b.revision) - number(a.revision));
    const current = revisions[0];
    const initiative = (rows.strategic_initiatives ?? []).find((item) => item.id === plan.initiative_id);
    const label = string(initiative?.statement) ? `plan «${string(initiative?.statement).slice(0, 80)}»` : "plan sin iniciativa identificable";
    if (!current) { issues.push(`[FALTA] Seguimiento de ${label}.`); continue; }
    if (string(current.cycle_id) !== string(cycle.id) || number(current.plan_version) !== number(plan.version))
      issues.push(`[FALTA] Versión vigente y ciclo de ${label}.`);
    const spec = (rows.kpi_specs ?? []).find((row) => row.id === current.kpi_id &&
      row.objective_id === plan.objective_id && row.status === "approved");
    if (!spec || number(current.kpi_version) !== number(spec.version))
      issues.push(`[FALTA] KPI aprobado y versión congelada de ${label}.`);
    if (!validMeasurement(string(current.measurement))) issues.push(`[FALTA] Medición numérica válida de ${label}.`);
    let rule: SourceRow = {};
    try { rule = JSON.parse(string(current.kpi_rule_json)) as SourceRow; } catch { /* issue below */ }
    if (!string(rule.formula) || !string(rule.target) ||
      (Boolean(rule.requires_denominator) || /[/÷]/.test(string(rule.formula))) &&
      (!validMeasurement(string(current.measured_denominator)) ||
        Number(string(current.measured_denominator).replace(",", ".")) <= 0))
      issues.push(`[FALTA] Regla KPI o denominador congelado de ${label}.`);
    if (!string(current.progress_note)) issues.push(`[FALTA] Avance de ${label}.`);
    let evidence: unknown;
    try { evidence = JSON.parse(string(current.evidence_json)); } catch { /* issue below */ }
    if (!Array.isArray(evidence) || !evidence.length || evidence.some((item) => !item || typeof item !== "object" ||
      (item as SourceRow).type === "file" && !(rows.evidence_files ?? []).some((file) => file.id === (item as SourceRow).id) ||
      (item as SourceRow).type === "note" && !string((item as SourceRow).note) ||
      !["file", "note"].includes(string((item as SourceRow).type))) ||
      string(current.provenance) === "simulated" && !evidence.some((item) => item && typeof item === "object" &&
        string((item as SourceRow).note).includes("[SIMULADO PARA PRUEBA]")) ||
      string(current.provenance) === "real" && !evidence.some((item) => item && typeof item === "object" &&
        (item as SourceRow).type === "file"))
      issues.push(`[FALTA] Evidencia de ${label}.`);
    let checks: unknown;
    try { checks = JSON.parse(string(current.milestone_checks_json)); } catch { /* issue below */ }
    let milestones: unknown;
    try { milestones = JSON.parse(string(plan.milestones_json)); } catch { /* issue below */ }
    const due = Array.isArray(milestones) ? milestones.filter((item) => item && typeof item === "object" &&
      string((item as SourceRow).date) <= bounds.end) : [];
    const milestoneKey = (item: SourceRow) => canonicalJson([item.date, item.name]);
    const dueCounts = new Map<string, number>();
    for (const item of due) {
      const key = milestoneKey(item as SourceRow);
      dueCounts.set(key, (dueCounts.get(key) ?? 0) + 1);
    }
    const checkCounts = new Map<string, number>();
    if (Array.isArray(checks)) for (const item of checks) {
      if (!item || typeof item !== "object") continue;
      const key = milestoneKey(item as SourceRow);
      checkCounts.set(key, (checkCounts.get(key) ?? 0) + 1);
    }
    if (!Array.isArray(checks) || !Array.isArray(milestones) || checks.length !== due.length ||
      checks.some((item) => !item || typeof item !== "object" ||
        !["completed", "pending"].includes(string((item as SourceRow).result)) ||
        (item as SourceRow).result === "completed" && !string((item as SourceRow).evidence)) ||
      dueCounts.size !== checkCounts.size ||
      [...dueCounts].some(([key, count]) => checkCounts.get(key) !== count))
      issues.push(`[FALTA] Estado o evidencia de hitos de ${label}.`);
    if (!["simulated", "real"].includes(string(current.provenance)))
      issues.push(`[FALTA] Procedencia de ${label}.`);
  }
  return issues;
}
